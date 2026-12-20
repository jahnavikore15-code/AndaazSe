"""AWS service integrations for Andaaz Se.

Uses IAM roles / standard boto3 credential chain in deployed environments.
Never hardcode credentials or expose AWS secrets to the frontend.
"""
from __future__ import annotations

import json
import os
import time
import urllib.request
from typing import Any, Dict, List, Optional

import boto3
from botocore.exceptions import BotoCoreError, ClientError

from app.config import settings


class AWSConfigurationError(RuntimeError):
    """Raised when live AWS services are invoked without required configuration."""


def aws_is_configured() -> bool:
    return settings.is_aws_configured


class S3AudioService:
    def __init__(self, bucket_name: Optional[str] = None, region: Optional[str] = None) -> None:
        self.bucket_name = bucket_name or settings.s3_bucket_name
        self.region = region or settings.aws_region

    def upload_audio(
        self, file_bytes: bytes, filename: str, content_type: str, recipe_id: str
    ) -> Dict[str, str]:
        if not self.bucket_name:
            raise AWSConfigurationError("S3_BUCKET_NAME is not configured.")

        safe_name = os.path.basename(filename).replace(" ", "_")
        key = f"recordings/{recipe_id}/{safe_name}"
        client = boto3.client("s3", region_name=self.region)
        try:
            client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=file_bytes,
                ContentType=content_type or "audio/mpeg",
                ServerSideEncryption="AES256",
                Metadata={"recipe_id": recipe_id},
            )
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to upload audio to S3: {exc}") from exc

        return {"bucket": self.bucket_name, "key": key, "s3_uri": f"s3://{self.bucket_name}/{key}"}


class TranscribeService:
    def __init__(self, region: Optional[str] = None) -> None:
        self.region = region or settings.aws_region

    @staticmethod
    def _media_format(filename: str) -> str:
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "mp3"
        supported = {"mp3", "mp4", "wav", "flac", "ogg", "amr", "webm", "m4a"}
        return "mp4" if ext == "m4a" else (ext if ext in supported else "mp3")

    def start_transcription_job(
        self,
        s3_uri: str,
        job_name: str,
        filename: str,
        language_code: Optional[str] = None,
    ) -> Dict[str, str]:
        """Start an asynchronous AWS Transcribe job and return immediately."""
        if not aws_is_configured():
            raise AWSConfigurationError("AWS Transcribe requires S3_BUCKET_NAME and AWS credentials.")

        client = boto3.client("transcribe", region_name=self.region)
        lang = language_code or settings.transcribe_language_code
        media_format = self._media_format(filename)

        try:
            resp = client.start_transcription_job(
                TranscriptionJobName=job_name,
                Media={"MediaFileUri": s3_uri},
                MediaFormat=media_format,
                LanguageCode=lang,
            )
            job = resp.get("TranscriptionJob", {})
            return {
                "job_name": job.get("TranscriptionJobName", job_name),
                "status": job.get("TranscriptionJobStatus", "IN_PROGRESS"),
                "language_code": lang,
            }
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to start AWS Transcribe job: {exc}") from exc

    def get_transcription_status(self, job_name: str) -> Dict[str, Any]:
        """Check status of an asynchronous AWS Transcribe job and fetch transcript when complete."""
        if not aws_is_configured():
            raise AWSConfigurationError("AWS Transcribe requires S3_BUCKET_NAME and AWS credentials.")

        client = boto3.client("transcribe", region_name=self.region)
        try:
            resp = client.get_transcription_job(TranscriptionJobName=job_name)
            job = resp["TranscriptionJob"]
            status = job["TranscriptionJobStatus"]
            result: Dict[str, Any] = {"job_name": job_name, "status": status}

            if status == "COMPLETED":
                transcript_uri = job["Transcript"]["TranscriptFileUri"]
                with urllib.request.urlopen(transcript_uri, timeout=15) as f:
                    payload = json.loads(f.read().decode("utf-8"))
                transcripts = payload.get("results", {}).get("transcripts", [])
                result["transcript"] = transcripts[0].get("transcript", "") if transcripts else ""
            elif status == "FAILED":
                result["failure_reason"] = job.get("FailureReason", "Unknown Transcribe error")

            return result
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to check AWS Transcribe status: {exc}") from exc

    def transcribe_audio(
        self,
        s3_uri: str,
        job_name: str,
        filename: str,
        language_code: Optional[str] = None,
        timeout_seconds: int = 120,
    ) -> str:
        self.start_transcription_job(
            s3_uri=s3_uri,
            job_name=job_name,
            filename=filename,
            language_code=language_code,
        )
        deadline = time.time() + timeout_seconds
        while time.time() < deadline:
            status_info = self.get_transcription_status(job_name)
            status = status_info["status"]
            if status == "COMPLETED":
                return status_info.get("transcript", "")
            if status == "FAILED":
                raise RuntimeError(
                    f"AWS Transcribe failed: {status_info.get('failure_reason', 'Unknown error')}"
                )
            time.sleep(3)

        raise TimeoutError("AWS Transcribe job timed out while waiting for completion.")


class DynamoDBRecipeRepository:
    def __init__(self, table_name: Optional[str] = None, region: Optional[str] = None) -> None:
        self.table_name = table_name or settings.dynamodb_table_name
        self.region = region or settings.aws_region

    def _table(self):
        if not self.table_name:
            raise AWSConfigurationError("DYNAMODB_TABLE_NAME is not configured.")
        resource = boto3.resource("dynamodb", region_name=self.region)
        return resource.Table(self.table_name)

    def save_recipe(self, recipe: Dict[str, Any]) -> Dict[str, Any]:
        table = self._table()
        try:
            table.put_item(Item=recipe)
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to save recipe to DynamoDB: {exc}") from exc
        return recipe

    def list_recipes(self) -> List[Dict[str, Any]]:
        table = self._table()
        try:
            resp = table.scan()
            items = resp.get("Items", [])
            items.sort(key=lambda r: r.get("created_at", ""), reverse=True)
            return items
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to list recipes from DynamoDB: {exc}") from exc

    def get_recipe(self, recipe_id: str) -> Optional[Dict[str, Any]]:
        table = self._table()
        try:
            resp = table.get_item(Key={"id": recipe_id})
            return resp.get("Item")
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to fetch recipe from DynamoDB: {exc}") from exc

    def delete_recipe(self, recipe_id: str) -> bool:
        table = self._table()
        try:
            table.delete_item(Key={"id": recipe_id})
            return True
        except (BotoCoreError, ClientError) as exc:
            raise RuntimeError(f"Failed to delete recipe from DynamoDB: {exc}") from exc

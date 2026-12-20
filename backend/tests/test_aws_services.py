import io
import json
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import recipe_service
from app.services.aws_services import (
    AWSConfigurationError,
    DynamoDBRecipeRepository,
    S3AudioService,
    TranscribeService,
)

client = TestClient(app)


def test_s3_upload_requires_bucket():
    service = S3AudioService(bucket_name="")
    with pytest.raises(AWSConfigurationError):
        service.upload_audio(b"audio", "clip.mp3", "audio/mpeg", "rec-1")


@patch("app.services.aws_services.boto3.client")
def test_s3_upload_uses_aes256_encryption(mock_boto_client):
    mock_s3 = MagicMock()
    mock_boto_client.return_value = mock_s3

    service = S3AudioService(bucket_name="andaazse-audio-bucket", region="ap-south-1")
    result = service.upload_audio(b"bytes", "../unsafe/dadi halwa.m4a", "audio/mp4", "rec-42")

    assert result["bucket"] == "andaazse-audio-bucket"
    assert result["key"] == "recordings/rec-42/dadi_halwa.m4a"
    assert result["s3_uri"] == "s3://andaazse-audio-bucket/recordings/rec-42/dadi_halwa.m4a"
    mock_s3.put_object.assert_called_once()
    kwargs = mock_s3.put_object.call_args.kwargs
    assert kwargs["ServerSideEncryption"] == "AES256"
    assert kwargs["Metadata"] == {"recipe_id": "rec-42"}


@patch("app.services.aws_services.aws_is_configured", return_value=True)
@patch("app.services.aws_services.boto3.client")
def test_transcribe_async_start_and_status(mock_boto_client, _mock_cfg):
    mock_transcribe = MagicMock()
    mock_boto_client.return_value = mock_transcribe
    mock_transcribe.start_transcription_job.return_value = {
        "TranscriptionJob": {
            "TranscriptionJobName": "andaazse-job-1",
            "TranscriptionJobStatus": "IN_PROGRESS",
        }
    }

    svc = TranscribeService(region="ap-south-1")
    started = svc.start_transcription_job(
        s3_uri="s3://bucket/recordings/1/clip.m4a",
        job_name="andaazse-job-1",
        filename="clip.m4a",
        language_code="hi-IN",
    )
    assert started["status"] == "IN_PROGRESS"
    assert started["language_code"] == "hi-IN"

    # Simulate COMPLETED status with transcript URL fetch
    mock_transcribe.get_transcription_job.return_value = {
        "TranscriptionJob": {
            "TranscriptionJobStatus": "COMPLETED",
            "Transcript": {"TranscriptFileUri": "https://example.com/transcript.json"},
        }
    }
    fake_resp = MagicMock()
    fake_resp.read.return_value = json.dumps(
        {"results": {"transcripts": [{"transcript": "Ek mutthi kaju daalna."}]}}
    ).encode("utf-8")
    fake_resp.__enter__.return_value = fake_resp

    with patch("app.services.aws_services.urllib.request.urlopen", return_value=fake_resp):
        status = svc.get_transcription_status("andaazse-job-1")
    assert status["status"] == "COMPLETED"
    assert status["transcript"] == "Ek mutthi kaju daalna."


@patch("app.services.aws_services.boto3.resource")
def test_dynamodb_repository_crud(mock_boto_resource):
    mock_table = MagicMock()
    mock_boto_resource.return_value.Table.return_value = mock_table
    mock_table.get_item.return_value = {"Item": {"id": "r-1", "title": "Halwa"}}
    mock_table.scan.return_value = {"Items": [{"id": "r-1", "created_at": "2026-01-01"}]}

    repo = DynamoDBRecipeRepository(table_name="andaazse-recipes", region="ap-south-1")
    repo.save_recipe({"id": "r-1", "title": "Halwa"})
    mock_table.put_item.assert_called_once()

    item = repo.get_recipe("r-1")
    assert item["title"] == "Halwa"

    items = repo.list_recipes()
    assert len(items) == 1

    assert repo.delete_recipe("r-1") is True
    mock_table.delete_item.assert_called_once_with(Key={"id": "r-1"})


def test_async_job_endpoint_in_demo_mode(tmp_path, monkeypatch):
    temp_file = tmp_path / "recipes.json"
    monkeypatch.setattr(recipe_service, "DATA_DIR", tmp_path)
    monkeypatch.setattr(recipe_service, "DATA_FILE", temp_file)

    fake_audio = io.BytesIO(b"RIFF....WAVEfmt ")
    start_resp = client.post(
        "/api/recipes/jobs/start",
        files={"file": ("halwa.wav", fake_audio, "audio/wav")},
        data={"title": "Async Demo Halwa", "cook_name": "Dadi"},
    )
    assert start_resp.status_code == 200
    job = start_resp.json()
    assert job["status"] == "completed"
    assert job["mode"] == "DEMO"
    assert job["recipe_id"]

    poll_resp = client.get(f"/api/recipes/jobs/{job['job_id']}")
    assert poll_resp.status_code == 200
    assert poll_resp.json()["recipe_id"] == job["recipe_id"]

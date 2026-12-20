"""Recipe preservation orchestration service.

Supports:
- DEMO mode (local JSON storage + transparent mock transcription/structuring)
- LIVE mode (S3 audio upload -> AWS Transcribe -> Strands Agent -> DynamoDB)
"""
from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.config import settings
from app.models.recipe_model import ProcessingStatus, Recipe
from app.services.aws_services import (
    DynamoDBRecipeRepository,
    S3AudioService,
    TranscribeService,
    aws_is_configured,
)
from app.services.strands_agent_service import (
    DEMO_TEMPLATES,
    generate_demo_recipe,
    structure_recipe_with_strands,
)

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
DATA_FILE = DATA_DIR / "recipes.json"

# In-memory job tracker for local / single-instance status polling
_JOBS: Dict[str, ProcessingStatus] = {}
_ASYNC_META: Dict[str, Dict[str, Any]] = {}


def _seed_initial_recipes() -> List[Dict[str, Any]]:
    now = datetime.now(timezone.utc).isoformat()
    seeds = [
        {
            "id": "demo-gajar-halwa",
            "title": "Dadi's Winter Gajar ka Halwa",
            "cook_name": "Kamla Dadi",
            "relationship": "Paternal Grandmother",
            "region": DEMO_TEMPLATES[0]["region"],
            "category": DEMO_TEMPLATES[0]["category"],
            "prep_time": DEMO_TEMPLATES[0]["prep_time"],
            "cook_time": DEMO_TEMPLATES[0]["cook_time"],
            "servings": DEMO_TEMPLATES[0]["servings"],
            "cultural_story": DEMO_TEMPLATES[0]["cultural_story"],
            "source_filename": "dadi_winter_halwa.m4a",
            "audio_s3_key": None,
            "created_at": now,
            "mode": "DEMO",
            "transcript": f"[DEMO SAMPLE] {DEMO_TEMPLATES[0]['transcript']}",
            "transcript_language": "hi-IN",
            "ingredients": DEMO_TEMPLATES[0]["ingredients"],
            "steps": DEMO_TEMPLATES[0]["steps"],
            "traditional_tips": DEMO_TEMPLATES[0]["traditional_tips"],
            "visual_cues_summary": DEMO_TEMPLATES[0]["visual_cues_summary"],
            "uncertain_details": DEMO_TEMPLATES[0]["uncertain_details"],
            "quantity_policy": Recipe.model_fields["quantity_policy"].default,
        },
        {
            "id": "demo-tadka-dal",
            "title": "Nani's Hing-Jeera Tadka Dal",
            "cook_name": "Savitri Nani",
            "relationship": "Maternal Grandmother",
            "region": DEMO_TEMPLATES[1]["region"],
            "category": DEMO_TEMPLATES[1]["category"],
            "prep_time": DEMO_TEMPLATES[1]["prep_time"],
            "cook_time": DEMO_TEMPLATES[1]["cook_time"],
            "servings": DEMO_TEMPLATES[1]["servings"],
            "cultural_story": DEMO_TEMPLATES[1]["cultural_story"],
            "source_filename": "nani_tadka_dal.wav",
            "audio_s3_key": None,
            "created_at": now,
            "mode": "DEMO",
            "transcript": f"[DEMO SAMPLE] {DEMO_TEMPLATES[1]['transcript']}",
            "transcript_language": "hi-IN",
            "ingredients": DEMO_TEMPLATES[1]["ingredients"],
            "steps": DEMO_TEMPLATES[1]["steps"],
            "traditional_tips": DEMO_TEMPLATES[1]["traditional_tips"],
            "visual_cues_summary": DEMO_TEMPLATES[1]["visual_cues_summary"],
            "uncertain_details": DEMO_TEMPLATES[1]["uncertain_details"],
            "quantity_policy": Recipe.model_fields["quantity_policy"].default,
        },
    ]
    return seeds


def _load_local() -> List[Dict[str, Any]]:
    if not DATA_FILE.exists():
        seeds = _seed_initial_recipes()
        _save_local(seeds)
        return seeds
    try:
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []


def _save_local(items: List[Dict[str, Any]]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def _update_job(
    job_id: str,
    status: str,
    step_label: str,
    progress: int,
    mode: str,
    recipe_id: Optional[str] = None,
    error: Optional[str] = None,
) -> None:
    _JOBS[job_id] = ProcessingStatus(
        job_id=job_id,
        status=status,  # type: ignore[arg-type]
        step_label=step_label,
        progress_percent=progress,
        mode=mode,  # type: ignore[arg-type]
        recipe_id=recipe_id,
        error=error,
    )


def get_job_status(job_id: str) -> Optional[ProcessingStatus]:
    status = _JOBS.get(job_id)
    if not status:
        return None

    # In LIVE mode, poll AWS Transcribe when job is still transcribing
    if status.mode == "LIVE" and status.status == "transcribing" and job_id in _ASYNC_META:
        meta = _ASYNC_META[job_id]
        t_info = TranscribeService().get_transcription_status(meta["transcription_job_name"])
        t_status = t_info["status"]
        if t_status == "FAILED":
            _update_job(
                job_id,
                "failed",
                "Transcription failed",
                100,
                "LIVE",
                error=t_info.get("failure_reason", "AWS Transcribe failed"),
            )
            return _JOBS[job_id]
        if t_status == "COMPLETED":
            transcript = t_info.get("transcript", "")
            _update_job(job_id, "structuring", "Structuring recipe with Strands Agent", 80, "LIVE")
            structured = structure_recipe_with_strands(
                transcript=transcript,
                title=meta["title"],
                cook_name=meta["cook_name"],
                relationship=meta["relationship"],
                region=meta["region"],
                category=meta["category"],
                cultural_story=meta["cultural_story"],
            )
            recipe_obj = Recipe(
                id=meta["recipe_id"],
                title=structured.get("title") or meta["title"] or "Family Heirloom Recipe",
                cook_name=meta["cook_name"] or structured.get("cook_name") or "A loved one",
                relationship=meta["relationship"] or structured.get("relationship") or "Family Cook",
                region=structured.get("region") or meta["region"] or "Indian Home Kitchen",
                category=structured.get("category") or meta["category"] or "Heirloom Dish",
                prep_time=structured.get("prep_time", "15 mins"),
                cook_time=structured.get("cook_time", "30 mins"),
                servings=structured.get("servings", "4 servings"),
                cultural_story=structured.get("cultural_story") or meta["cultural_story"],
                source_filename=meta["filename"],
                audio_s3_key=meta["audio_s3_key"],
                created_at=datetime.now(timezone.utc).isoformat(),
                mode="LIVE",
                transcript=transcript,
                transcript_language=meta["language"],
                ingredients=structured.get("ingredients", []),
                steps=structured.get("steps", []),
                traditional_tips=structured.get("traditional_tips", []),
                visual_cues_summary=structured.get("visual_cues_summary", []),
                uncertain_details=structured.get("uncertain_details", []),
            )
            DynamoDBRecipeRepository().save_recipe(recipe_obj.model_dump())
            _update_job(job_id, "completed", "Recipe preserved", 100, "LIVE", recipe_id=meta["recipe_id"])
            _ASYNC_META.pop(job_id, None)

    return _JOBS.get(job_id)


def start_async_preservation_job(
    file_bytes: bytes,
    filename: str,
    content_type: str,
    title: str = "",
    cook_name: str = "",
    relationship: str = "",
    region: str = "",
    category: str = "",
    language: str = "en-IN",
    cultural_story: str = "",
) -> ProcessingStatus:
    """Start an asynchronous audio upload + transcription job (supports DEMO and LIVE modes)."""
    recipe_id = str(uuid.uuid4())
    job_id = str(uuid.uuid4())
    demo = settings.is_demo_mode

    if demo:
        recipe = process_recording(
            file_bytes=file_bytes,
            filename=filename,
            content_type=content_type,
            title=title,
            cook_name=cook_name,
            relationship=relationship,
            region=region,
            category=category,
            language=language,
            cultural_story=cultural_story,
        )
        _update_job(job_id, "completed", "Demo recipe preserved", 100, "DEMO", recipe_id=recipe["id"])
        return _JOBS[job_id]

    if not aws_is_configured():
        raise RuntimeError("LIVE mode requires S3_BUCKET_NAME and DYNAMODB_TABLE_NAME.")

    _update_job(job_id, "uploading", "Uploading audio to Amazon S3", 25, "LIVE")
    upload_info = S3AudioService().upload_audio(file_bytes, filename, content_type, recipe_id)

    t_job_name = f"andaazse-{recipe_id[:12]}"
    TranscribeService().start_transcription_job(
        s3_uri=upload_info["s3_uri"],
        job_name=t_job_name,
        filename=filename,
        language_code=language,
    )
    _ASYNC_META[job_id] = {
        "recipe_id": recipe_id,
        "transcription_job_name": t_job_name,
        "audio_s3_key": upload_info["key"],
        "filename": filename,
        "title": title.strip(),
        "cook_name": cook_name.strip(),
        "relationship": relationship.strip(),
        "region": region.strip(),
        "category": category.strip(),
        "language": language,
        "cultural_story": cultural_story.strip(),
    }
    _update_job(job_id, "transcribing", "Transcribing speech with Amazon Transcribe", 50, "LIVE")
    return _JOBS[job_id]


def process_recording(
    file_bytes: bytes,
    filename: str,
    content_type: str,
    title: str = "",
    cook_name: str = "",
    relationship: str = "",
    region: str = "",
    category: str = "",
    language: str = "en-IN",
    cultural_story: str = "",
) -> Dict[str, Any]:
    recipe_id = str(uuid.uuid4())
    job_id = str(uuid.uuid4())
    demo = settings.is_demo_mode
    mode_label = "DEMO" if demo else "LIVE"

    try:
        if demo:
            _update_job(job_id, "structuring", "Generating demo recipe structure", 65, mode_label)
            structured = generate_demo_recipe(
                filename=filename,
                title=title,
                cook_name=cook_name,
                relationship=relationship,
                region=region,
                category=category,
                language=language,
                cultural_story=cultural_story,
            )
            audio_s3_key = None
        else:
            if not aws_is_configured():
                raise RuntimeError("LIVE mode requires S3_BUCKET_NAME and DYNAMODB_TABLE_NAME.")

            _update_job(job_id, "uploading", "Uploading recording to Amazon S3", 20, mode_label)
            s3_service = S3AudioService()
            upload_info = s3_service.upload_audio(file_bytes, filename, content_type, recipe_id)
            audio_s3_key = upload_info["key"]

            _update_job(job_id, "transcribing", "Transcribing speech with Amazon Transcribe", 50, mode_label)
            transcribe_service = TranscribeService()
            transcript = transcribe_service.transcribe_audio(
                s3_uri=upload_info["s3_uri"],
                job_name=f"andaazse-{recipe_id[:12]}",
                filename=filename,
                language_code=language,
            )

            _update_job(job_id, "structuring", "Extracting andaaz & cues via Strands Agent", 80, mode_label)
            structured = structure_recipe_with_strands(
                transcript=transcript,
                title=title,
                cook_name=cook_name,
                relationship=relationship,
                region=region,
                category=category,
                cultural_story=cultural_story,
            )
            structured["transcript"] = transcript
            structured["transcript_language"] = language

        recipe_obj = Recipe(
            id=recipe_id,
            title=structured.get("title") or title.strip() or "Family Heirloom Recipe",
            cook_name=cook_name.strip() or structured.get("cook_name") or "A loved one",
            relationship=relationship.strip() or structured.get("relationship") or "Family Cook",
            region=structured.get("region") or region.strip() or "Indian Home Kitchen",
            category=structured.get("category") or category.strip() or "Heirloom Dish",
            prep_time=structured.get("prep_time", "15 mins"),
            cook_time=structured.get("cook_time", "30 mins"),
            servings=structured.get("servings", "4 servings"),
            cultural_story=structured.get("cultural_story") or cultural_story.strip(),
            source_filename=filename,
            audio_s3_key=audio_s3_key,
            created_at=datetime.now(timezone.utc).isoformat(),
            mode=mode_label,  # type: ignore[arg-type]
            transcript=structured.get("transcript", ""),
            transcript_language=structured.get("transcript_language", language),
            ingredients=structured.get("ingredients", []),
            steps=structured.get("steps", []),
            traditional_tips=structured.get("traditional_tips", []),
            visual_cues_summary=structured.get("visual_cues_summary", []),
            uncertain_details=structured.get("uncertain_details", []),
        )
        recipe_dict = recipe_obj.model_dump()

        if demo:
            items = _load_local()
            items.insert(0, recipe_dict)
            _save_local(items)
        else:
            DynamoDBRecipeRepository().save_recipe(recipe_dict)

        _update_job(job_id, "completed", "Recipe preserved", 100, mode_label, recipe_id=recipe_id)
        recipe_dict["job_id"] = job_id
        return recipe_dict

    except Exception as exc:
        _update_job(job_id, "failed", "Processing failed", 100, mode_label, error=str(exc))
        raise


def generate_recipe_from_transcript(
    transcript: str,
    title: str = "",
    cook_name: str = "",
    relationship: str = "",
    region: str = "",
    category: str = "",
    language: str = "en-IN",
    cultural_story: str = "",
) -> Dict[str, Any]:
    """Generate and persist a structured recipe directly from a transcript."""
    recipe_id = str(uuid.uuid4())
    demo = settings.is_demo_mode
    mode_label = "DEMO" if demo else "LIVE"

    if demo:
        structured = generate_demo_recipe(
            filename="transcript_input.txt",
            title=title,
            cook_name=cook_name,
            relationship=relationship,
            region=region,
            category=category,
            language=language,
            cultural_story=cultural_story,
        )
        structured["transcript"] = f"[DEMO MODE — Transcript input] {transcript.strip()}"
    else:
        structured = structure_recipe_with_strands(
            transcript=transcript,
            title=title,
            cook_name=cook_name,
            relationship=relationship,
            region=region,
            category=category,
            cultural_story=cultural_story,
        )
        structured["transcript"] = transcript
        structured["transcript_language"] = language

    recipe_obj = Recipe(
        id=recipe_id,
        title=structured.get("title") or title.strip() or "Family Heirloom Recipe",
        cook_name=cook_name.strip() or structured.get("cook_name") or "A loved one",
        relationship=relationship.strip() or structured.get("relationship") or "Family Cook",
        region=structured.get("region") or region.strip() or "Indian Home Kitchen",
        category=structured.get("category") or category.strip() or "Heirloom Dish",
        prep_time=structured.get("prep_time", "15 mins"),
        cook_time=structured.get("cook_time", "30 mins"),
        servings=structured.get("servings", "4 servings"),
        cultural_story=structured.get("cultural_story") or cultural_story.strip(),
        source_filename="transcript",
        audio_s3_key=None,
        created_at=datetime.now(timezone.utc).isoformat(),
        mode=mode_label,  # type: ignore[arg-type]
        transcript=structured.get("transcript", ""),
        transcript_language=structured.get("transcript_language", language),
        ingredients=structured.get("ingredients", []),
        steps=structured.get("steps", []),
        traditional_tips=structured.get("traditional_tips", []),
        visual_cues_summary=structured.get("visual_cues_summary", []),
        uncertain_details=structured.get("uncertain_details", []),
    )
    recipe_dict = recipe_obj.model_dump()

    if demo:
        items = _load_local()
        items.insert(0, recipe_dict)
        _save_local(items)
    else:
        DynamoDBRecipeRepository().save_recipe(recipe_dict)

    return recipe_dict


def list_recipes(
    q: str = "",
    category: str = "",
    region: str = "",
    mode: str = "",
) -> List[Dict[str, Any]]:
    if settings.is_demo_mode:
        items = _load_local()
    else:
        items = DynamoDBRecipeRepository().list_recipes()

    query = q.strip().lower()
    cat = category.strip().lower()
    reg = region.strip().lower()
    m = mode.strip().upper()

    filtered = []
    for r in items:
        if cat and cat != "all" and r.get("category", "").lower() != cat:
            continue
        if reg and reg != "all" and reg not in r.get("region", "").lower():
            continue
        if m and m != "ALL" and r.get("mode", "").upper() != m:
            continue
        if query:
            ing_names = " ".join(i.get("name", "") for i in r.get("ingredients", []))
            haystack = " ".join(
                [
                    r.get("title", ""),
                    r.get("cook_name", ""),
                    r.get("region", ""),
                    r.get("category", ""),
                    r.get("cultural_story", ""),
                    ing_names,
                ]
            ).lower()
            if query not in haystack:
                continue
        filtered.append(r)

    return filtered


def get_recipe(recipe_id: str) -> Optional[Dict[str, Any]]:
    if settings.is_demo_mode:
        return next((r for r in _load_local() if r["id"] == recipe_id), None)
    return DynamoDBRecipeRepository().get_recipe(recipe_id)


def delete_recipe(recipe_id: str) -> bool:
    if settings.is_demo_mode:
        items = _load_local()
        new_items = [r for r in items if r["id"] != recipe_id]
        if len(new_items) == len(items):
            return False
        _save_local(new_items)
        return True
    return DynamoDBRecipeRepository().delete_recipe(recipe_id)

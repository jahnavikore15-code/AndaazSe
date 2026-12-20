from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from app.models.recipe_model import TranscriptGenerateRequest
from app.services.recipe_service import (
    delete_recipe,
    generate_recipe_from_transcript,
    get_job_status,
    get_recipe,
    list_recipes,
    process_recording,
    start_async_preservation_job,
)

router = APIRouter()

ALLOWED_MIME_PREFIXES = ("audio/", "video/webm", "application/ogg")
ALLOWED_EXTENSIONS = (".mp3", ".wav", ".m4a", ".ogg", ".webm", ".aac", ".flac", ".mp4")
MAX_UPLOAD_BYTES = 25 * 1024 * 1024


@router.post("/process")
async def process(
    file: UploadFile = File(...),
    title: str = Form(""),
    cook_name: str = Form(""),
    relationship: str = Form(""),
    region: str = Form(""),
    category: str = Form(""),
    language: str = Form("en-IN"),
    cultural_story: str = Form(""),
):
    content_type = (file.content_type or "").lower()
    filename = (file.filename or "recording.webm").lower()
    valid_mime = any(content_type.startswith(prefix) for prefix in ALLOWED_MIME_PREFIXES)
    valid_ext = filename.endswith(ALLOWED_EXTENSIONS)
    if not (valid_mime or (content_type == "application/octet-stream" and valid_ext)):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid audio recording (MP3, WAV, M4A, OGG, or WebM).",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded audio file is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Audio file must be 25 MB or smaller.",
        )

    try:
        return process_recording(
            file_bytes=content,
            filename=file.filename or "recording.webm",
            content_type=content_type,
            title=title,
            cook_name=cook_name,
            relationship=relationship,
            region=region,
            category=category,
            language=language,
            cultural_story=cultural_story,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process recording: {exc}") from exc


@router.post("/generate")
def generate_from_transcript(payload: TranscriptGenerateRequest):
    try:
        return generate_recipe_from_transcript(
            transcript=payload.transcript,
            title=payload.title,
            cook_name=payload.cook_name,
            relationship=payload.relationship,
            region=payload.region,
            category=payload.category,
            language=payload.language,
            cultural_story=payload.cultural_story,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to generate recipe: {exc}") from exc


@router.get("")
def all_recipes(
    q: str = Query("", description="Search by title, cook, ingredient, or region"),
    category: str = Query("", description="Filter by category"),
    region: str = Query("", description="Filter by region"),
    mode: str = Query("", description="Filter by DEMO or LIVE"),
):
    return list_recipes(q=q, category=category, region=region, mode=mode)


@router.post("/jobs/start")
async def start_async_job(
    file: UploadFile = File(...),
    title: str = Form(""),
    cook_name: str = Form(""),
    relationship: str = Form(""),
    region: str = Form(""),
    category: str = Form(""),
    language: str = Form("en-IN"),
    cultural_story: str = Form(""),
):
    content_type = (file.content_type or "").lower()
    filename = (file.filename or "recording.webm").lower()
    valid_mime = any(content_type.startswith(prefix) for prefix in ALLOWED_MIME_PREFIXES)
    valid_ext = filename.endswith(ALLOWED_EXTENSIONS)
    if not (valid_mime or (content_type == "application/octet-stream" and valid_ext)):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid audio recording (MP3, WAV, M4A, OGG, or WebM).",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded audio file is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Audio file must be 25 MB or smaller.")

    try:
        return start_async_preservation_job(
            file_bytes=content,
            filename=file.filename or "recording.webm",
            content_type=content_type,
            title=title,
            cook_name=cook_name,
            relationship=relationship,
            region=region,
            category=category,
            language=language,
            cultural_story=cultural_story,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to start preservation job: {exc}") from exc


@router.get("/jobs/{job_id}")
def job_status(job_id: str):
    status = get_job_status(job_id)
    if not status:
        raise HTTPException(status_code=404, detail="Processing job not found")
    return status


@router.get("/{recipe_id}")
def one_recipe(recipe_id: str):
    recipe = get_recipe(recipe_id)
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe


@router.delete("/{recipe_id}")
def remove_recipe(recipe_id: str):
    deleted = delete_recipe(recipe_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return {"deleted": True, "id": recipe_id}

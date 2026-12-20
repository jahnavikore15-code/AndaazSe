from fastapi import APIRouter
from app.config import settings

router = APIRouter()


@router.get("/health")
def health():
    return {
        "status": "ok",
        "service": "andaaz-se-api",
        "version": "1.0.0",
        "mode": "DEMO" if settings.is_demo_mode else "LIVE",
        "aws_configured": settings.is_aws_configured,
        "llm_provider": settings.llm_provider,
        "llm_configured": settings.is_llm_configured,
    }

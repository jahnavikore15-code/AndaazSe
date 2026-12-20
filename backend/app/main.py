from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes.health import router as health_router
from app.routes.recipes import router as recipes_router

app = FastAPI(
    title="Andaaz Se API",
    version="1.0.0",
    description="AI-powered Traditional Indian Family Recipe Preservation",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, tags=["health"])
app.include_router(recipes_router, prefix="/api/recipes", tags=["recipes"])

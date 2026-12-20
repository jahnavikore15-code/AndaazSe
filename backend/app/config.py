import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    app_mode: str = os.getenv("APP_MODE", "demo").strip().lower()
    cors_origins_raw: str = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )
    aws_region: str = os.getenv("AWS_REGION", "ap-south-1")
    s3_bucket_name: str = os.getenv("S3_BUCKET_NAME", "").strip()
    dynamodb_table_name: str = os.getenv("DYNAMODB_TABLE_NAME", "").strip()
    transcribe_language_code: str = os.getenv("TRANSCRIBE_LANGUAGE_CODE", "en-IN").strip()
    llm_provider: str = os.getenv("LLM_PROVIDER", "bedrock").strip().lower()
    llm_model_id: str = os.getenv(
        "LLM_MODEL_ID", "anthropic.claude-3-5-sonnet-20241022-v2:0"
    ).strip()

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]

    @property
    def is_aws_configured(self) -> bool:
        return bool(self.s3_bucket_name and self.dynamodb_table_name)

    @property
    def is_llm_configured(self) -> bool:
        if self.llm_provider == "bedrock":
            return self.is_aws_configured or bool(os.getenv("AWS_ACCESS_KEY_ID"))
        if self.llm_provider == "openai":
            return bool(os.getenv("OPENAI_API_KEY"))
        if self.llm_provider == "anthropic":
            return bool(os.getenv("ANTHROPIC_API_KEY"))
        if self.llm_provider == "ollama":
            return bool(os.getenv("OLLAMA_HOST"))
        return False

    @property
    def is_demo_mode(self) -> bool:
        return self.app_mode != "live" or not (self.is_aws_configured and self.is_llm_configured)


settings = Settings()

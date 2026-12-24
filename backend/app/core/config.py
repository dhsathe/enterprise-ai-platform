
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    APP_NAME: str = "Enterprise AI Knowledge Platform"
    APP_ENV: str = "development"

    LLM_PROVIDER: str = "gemini"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.8-flash"

    MAX_OUTPUT_TOKENS: int = 1024
    TEMPERATURE: float = 0.2
    LLM_REQUEST_TIMEOUT_SECONDS: float = 45.0

    DOCUMENT_STORAGE_DIR: Path = BACKEND_DIR / "data" / "documents"
    DOCUMENT_DATABASE_PATH: Path = BACKEND_DIR / "data" / "documents.db"
    MAX_DOCUMENT_SIZE_MB: int = 10

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

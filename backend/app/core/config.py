from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Enterprise AI Knowledge Platform"
    APP_ENV: str = "development"

    LLM_PROVIDER: str = "gemini"

    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-3.8-flash"

    MAX_OUTPUT_TOKENS: int = 1024
    TEMPERATURE: float = 0.2

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
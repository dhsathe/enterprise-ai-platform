from functools import lru_cache

from app.core.config import get_settings
from app.providers.base import LLMProvider
from app.providers.gemini import GeminiProvider


@lru_cache
def get_llm_provider() -> LLMProvider:
    settings = get_settings()

    provider_name = settings.LLM_PROVIDER.lower()

    if provider_name == "gemini":
        return GeminiProvider()

    raise ValueError(
        f"Unsupported LLM provider: {provider_name}"
    )
from functools import lru_cache

from app.core.config import get_settings
from app.providers.base import LLMProvider
from app.providers.gemini import GeminiProvider


@lru_cache(maxsize=1)
def get_llm_provider() -> LLMProvider:
    settings = get_settings()
    provider_name = settings.LLM_PROVIDER.strip().lower()

    if provider_name == "gemini":
        return GeminiProvider()

    raise ValueError(f"Unsupported LLM provider: {provider_name}")


async def close_llm_provider() -> None:
    if get_llm_provider.cache_info().currsize == 0:
        return

    provider = get_llm_provider()
    await provider.close()
    get_llm_provider.cache_clear()

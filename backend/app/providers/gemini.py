import asyncio

from google import genai
from google.genai import types

from app.core.config import get_settings
from app.providers.base import LLMProvider


class GeminiProvider(LLMProvider):
    def __init__(self) -> None:
        self.settings = get_settings()

        if not self.settings.GEMINI_API_KEY.strip():
            raise RuntimeError(
                "GEMINI_API_KEY is not configured. Add it to backend/.env."
            )

        self.client = genai.Client(api_key=self.settings.GEMINI_API_KEY)

    async def generate_response(self, prompt: str) -> str:
        response = await asyncio.wait_for(
            self.client.aio.models.generate_content(
                model=self.settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=self.settings.TEMPERATURE,
                    max_output_tokens=self.settings.MAX_OUTPUT_TOKENS,
                ),
            ),
            timeout=self.settings.LLM_REQUEST_TIMEOUT_SECONDS,
        )

        response_text = response.text
        if not response_text or not response_text.strip():
            raise RuntimeError("Gemini returned an empty response.")

        return response_text

    async def close(self) -> None:
        await self.client.aio.aclose()

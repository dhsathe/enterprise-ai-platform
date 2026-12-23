from google import genai
from google.genai import types

from app.core.config import get_settings
from app.providers.base import LLMProvider


class GeminiProvider(LLMProvider):

    def __init__(self):
        self.settings = get_settings()

        self.client = genai.Client(
            api_key=self.settings.GEMINI_API_KEY
        )

    async def generate_response(
        self,
        prompt: str
    ) -> str:

        response = await self.client.aio.models.generate_content(
            model=self.settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=self.settings.TEMPERATURE,
                max_output_tokens=self.settings.MAX_OUTPUT_TOKENS
            )
        )

        if not response.text:
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        return response.text
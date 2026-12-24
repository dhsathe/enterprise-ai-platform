import asyncio
import logging

from fastapi import APIRouter, HTTPException

from app.core.config import get_settings
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import generate_chat_response

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    settings = get_settings()

    try:
        response = await generate_chat_response(request.message)

        return ChatResponse(
            provider=settings.LLM_PROVIDER,
            model=settings.GEMINI_MODEL,
            response=response,
        )
    except asyncio.TimeoutError as exc:
        logger.warning("Chat generation timed out.")
        raise HTTPException(
            status_code=504,
            detail="The AI provider took too long to respond. Please try again.",
        ) from exc
    except RuntimeError as exc:
        logger.exception("Chat provider configuration or response error.")
        raise HTTPException(
            status_code=503,
            detail="The AI service is not currently configured or available.",
        ) from exc
    except Exception as exc:
        logger.exception(
            "Chat generation failed. Error type: %s",
            type(exc).__name__,
        )
        raise HTTPException(
            status_code=502,
            detail="Unable to generate an AI response. Please try again later.",
        ) from exc

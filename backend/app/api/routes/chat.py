
import logging

from fastapi import APIRouter, HTTPException

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import generate_chat_response
from app.core.config import get_settings


logger = logging.getLogger(__name__)

router = APIRouter()

settings = get_settings()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):

    try:
        response = await generate_chat_response(
            request.message
        )

        return ChatResponse(
            provider=settings.LLM_PROVIDER,
            model=settings.GEMINI_MODEL,
            response=response
        )

    except Exception as exc:
        logger.exception(
            "Chat generation failed. Error type: %s",
            type(exc).__name__
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to generate an AI response. Check backend logs."
        ) from exc

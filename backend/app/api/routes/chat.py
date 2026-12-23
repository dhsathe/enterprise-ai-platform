from fastapi import APIRouter, HTTPException

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import generate_chat_response
from app.core.config import get_settings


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

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to generate an AI response. Please try again."
        )
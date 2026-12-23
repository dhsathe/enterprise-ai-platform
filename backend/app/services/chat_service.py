from app.providers.factory import get_llm_provider


async def generate_chat_response(message: str) -> str:
    provider = get_llm_provider()

    response = await provider.generate_response(message)

    return response
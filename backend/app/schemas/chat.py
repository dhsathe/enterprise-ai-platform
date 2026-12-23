from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=4000
    )


class ChatResponse(BaseModel):
    provider: str
    model: str
    response: str
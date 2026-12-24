from abc import ABC, abstractmethod


class LLMProvider(ABC):
    @abstractmethod
    async def generate_response(self, prompt: str) -> str:
        raise NotImplementedError

    async def close(self) -> None:
        """Release provider resources when the application shuts down."""

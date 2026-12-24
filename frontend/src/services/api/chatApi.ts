
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  provider: string;
  model: string;
  response: string;
}

export async function sendChatMessage(
  message: string
): Promise<ChatResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
      } satisfies ChatRequest),
    }
  );

  if (!response.ok) {
    throw new Error(
      `API request failed with status ${response.status}`
    );
  }

  return (await response.json()) as ChatResponse;
}

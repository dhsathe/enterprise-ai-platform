const configuredApiBaseUrl: string | undefined = import.meta.env.VITE_API_BASE_URL;

const API_BASE_URL: string | undefined = configuredApiBaseUrl
  ?.trim()
  .replace(/\/+$/, "");

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  provider: string;
  model: string;
  response: string;
}

function isChatResponse(value: unknown): value is ChatResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.provider === "string" &&
    typeof candidate.model === "string" &&
    typeof candidate.response === "string"
  );
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();

    if (typeof body === "object" && body !== null && "detail" in body) {
      const detail: unknown = (body as { detail: unknown }).detail;

      if (typeof detail === "string" && detail.trim()) {
        return detail;
      }
    }
  } catch {
    // The server may return an empty or non-JSON error response.
  }

  return `API request failed with status ${response.status}.`;
}

export async function sendChatMessage(
  message: string,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  if (!API_BASE_URL) {
    throw new Error(
      "API base URL is not configured. Set VITE_API_BASE_URL in the frontend .env file.",
    );
  }

  const request: ChatRequest = { message };

  const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  const result: unknown = await response.json();

  if (!isChatResponse(result)) {
    throw new Error("The API returned an invalid chat response.");
  }

  return result;
}

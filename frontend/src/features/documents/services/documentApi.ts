
import type {
  DocumentDetailResponse,
  DocumentListResponse,
  DocumentResponse,
} from "../types/document";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function getApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  return `${API_BASE_URL.replace(/\/+$/, "")}${path}`;
}

async function ensureSuccess(response: Response): Promise<void> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;

    try {
      const body: unknown = await response.json();

      if (
        typeof body === "object" &&
        body !== null &&
        "detail" in body &&
        typeof body.detail === "string"
      ) {
        message = body.detail;
      }
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }

    throw new Error(message);
  }
}

export async function getDocuments(): Promise<DocumentListResponse> {
  const response = await fetch(getApiUrl("/api/v1/documents"));

  await ensureSuccess(response);

  return (await response.json()) as DocumentListResponse;
}

export async function uploadDocument(
  file: File,
): Promise<DocumentResponse> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    getApiUrl("/api/v1/documents/upload"),
    {
      method: "POST",
      body: formData,
    },
  );

  await ensureSuccess(response);

  return (await response.json()) as DocumentResponse;
}

export async function getDocumentById(
  documentId: string,
): Promise<DocumentDetailResponse> {
  const response = await fetch(
    getApiUrl(
      `/api/v1/documents/${encodeURIComponent(documentId)}`,
    ),
  );

  await ensureSuccess(response);

  return (await response.json()) as DocumentDetailResponse;
}

export async function deleteDocument(
  documentId: string,
): Promise<void> {
  const response = await fetch(
    getApiUrl(
      `/api/v1/documents/${encodeURIComponent(documentId)}`,
    ),
    {
      method: "DELETE",
    },
  );

  await ensureSuccess(response);
}

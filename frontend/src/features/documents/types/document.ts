export type DocumentStatus = "completed" | "processing" | "failed";

export interface DocumentResponse {
  id: string;
  filename: string;
  file_type: string;
  content_type: string;
  size_bytes: number;
  status: string;
  extracted_characters: number;
  created_at: string;
}

export interface DocumentDetailResponse extends DocumentResponse {
  extracted_text: string;
}

export interface DocumentListResponse {
  documents: DocumentResponse[];
  total: number;
}

export interface DocumentDeleteResponse {
  id: string;
  message: string;
}
import { useRef, useState } from "react";

import "./DocumentUpload.css";

interface DocumentUploadProps {
  isUploading: boolean;
  onUpload: (file: File) => Promise<void>;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt"];

export default function DocumentUpload({
  isUploading,
  onUpload,
}: DocumentUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = event.currentTarget.files?.[0];

    event.currentTarget.value = "";

    if (!file) {
      return;
    }

    setValidationError(null);

    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setValidationError("Only PDF, DOCX and TXT files are supported.");
      return;
    }

    if (file.size === 0) {
      setValidationError("The selected file is empty.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError("File size must not exceed 10 MB.");
      return;
    }

    await onUpload(file);
  }

  return (
    <section className="document-upload">
      <div className="document-upload__content">
        <div className="document-upload__icon" aria-hidden="true">
          ↑
        </div>

        <h3>Upload your documents</h3>

        <p>Add PDF, DOCX or TXT files to your enterprise knowledge base.</p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(event) => {
            void handleFileSelection(event);
          }}
          disabled={isUploading}
          className="document-upload__input"
          aria-label="Choose a document to upload"
        />

        <button
          type="button"
          className="document-upload__button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? "Uploading..." : "Choose document"}
        </button>

        <span className="document-upload__hint">
          Supported formats: PDF, DOCX, TXT · Maximum size: 10 MB
        </span>

        {validationError && (
          <p className="document-upload__error" role="alert">
            {validationError}
          </p>
        )}
      </div>
    </section>
  );
}

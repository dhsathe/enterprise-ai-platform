import { useCallback, useEffect, useState } from "react";

import {
  deleteDocument as deleteDocumentRequest,
  getDocumentById,
  getDocuments,
  uploadDocument as uploadDocumentRequest,
} from "../services/documentApi";

import type {
  DocumentDetailResponse,
  DocumentResponse,
} from "../types/document";

interface UseDocumentsReturn {
  documents: DocumentResponse[];
  selectedDocument: DocumentDetailResponse | null;
  isLoading: boolean;
  isUploading: boolean;
  isLoadingDetail: boolean;
  deletingDocumentId: string | null;
  error: string | null;
  loadDocuments: () => Promise<void>;
  upload: (file: File) => Promise<void>;
  remove: (documentId: string) => Promise<void>;
  view: (documentId: string) => Promise<void>;
  closeDetail: () => void;
}

export function useDocuments(): UseDocumentsReturn {
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentDetailResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const [deletingDocumentId, setDeletingDocumentId] =
    useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  const loadDocuments = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getDocuments();
      setDocuments(result.documents);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load documents.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const upload = useCallback(
    async (file: File): Promise<void> => {
      setIsUploading(true);
      setError(null);

      try {
        await uploadDocumentRequest(file);
        await loadDocuments();
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to upload document.",
        );
      } finally {
        setIsUploading(false);
      }
    },
    [loadDocuments],
  );

  const remove = useCallback(
    async (documentId: string): Promise<void> => {
      setDeletingDocumentId(documentId);
      setError(null);

      try {
        await deleteDocumentRequest(documentId);

        setDocuments((current) =>
          current.filter((document) => document.id !== documentId),
        );

        setSelectedDocument((current) =>
          current?.id === documentId ? null : current,
        );
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to delete document.",
        );
      } finally {
        setDeletingDocumentId(null);
      }
    },
    [],
  );

  const view = useCallback(async (documentId: string): Promise<void> => {
    setIsLoadingDetail(true);
    setError(null);

    try {
      const result = await getDocumentById(documentId);
      setSelectedDocument(result);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve document details.",
      );
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  const closeDetail = useCallback((): void => {
    setSelectedDocument(null);
  }, []);

  return {
    documents,
    selectedDocument,
    isLoading,
    isUploading,
    isLoadingDetail,
    deletingDocumentId,
    error,
    loadDocuments,
    upload,
    remove,
    view,
    closeDetail,
  };
}
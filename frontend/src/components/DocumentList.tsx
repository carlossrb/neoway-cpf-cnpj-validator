import { useState, useEffect } from "react";
import { documentsApi } from "../services/api";
import type {
  Document,
  DocumentsResponse,
  DocumentType,
  SortField,
  SortOrder,
} from "../types/document";
import DocumentCard from "./DocumentCard";
import DocumentFilters from "./DocumentFilters";
import Pagination from "./Pagination";

export default function DocumentList() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState<{
    number?: string;
    type?: DocumentType;
    blocklist?: boolean;
    sortBy?: SortField;
    sortOrder?: SortOrder;
  }>({});

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response: DocumentsResponse = await documentsApi.findAll({
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
      });
      setDocuments(response.data);
      setPagination({
        page: response.page,
        limit: response.limit,
        total: response.total,
        totalPages: response.totalPages,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || "Erro ao carregar documentos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [pagination.page, filters]);

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este documento?")) {
      return;
    }
    try {
      await documentsApi.delete(id);
      fetchDocuments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Erro ao excluir documento");
    }
  };

  const handleToggleBlocklist = async (id: string) => {
    try {
      await documentsApi.toggleBlocklist(id);
      fetchDocuments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Erro ao atualizar status");
    }
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  if (loading && documents.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-lg text-gray-600 dark:text-gray-400">
          Carregando...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DocumentFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {documents.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Nenhum documento encontrado
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                onDelete={handleDelete}
                onToggleBlocklist={handleToggleBlocklist}
              />
            ))}
          </div>

          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

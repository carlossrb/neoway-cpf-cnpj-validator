import { DocumentType, type Document } from "../types/document";

interface DocumentCardProps {
  document: Document;
  onDelete: (id: string) => void;
  onToggleBlocklist: (id: string) => void;
}

export default function DocumentCard({
  document,
  onDelete,
  onToggleBlocklist,
}: DocumentCardProps) {
  const isCPF = document.type === DocumentType.CPF;

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 transition-colors ${
        document.blocklist ? "border-red-500" : "border-green-500"
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            {document.formattedNumber}
          </h3>
          <span
            className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded ${
              isCPF
                ? "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                : "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
            }`}
          >
            {document.type}
          </span>
        </div>
        <span
          className={`px-2 py-1 text-xs font-medium rounded ${
            document.blocklist
              ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
          }`}
        >
          {document.blocklist ? "Bloqueado" : "Ativo"}
        </span>
      </div>

      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        <p>
          Criado em: {new Date(document.createdAt).toLocaleDateString("pt-BR")}
        </p>
        <p>
          Atualizado em:{" "}
          {new Date(document.updatedAt).toLocaleDateString("pt-BR")}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onToggleBlocklist(document.id)}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            document.blocklist
              ? "bg-green-600 text-white hover:bg-green-700"
              : "bg-red-600 text-white hover:bg-red-700"
          }`}
        >
          {document.blocklist ? "Desbloquear" : "Bloquear"}
        </button>
        <button
          onClick={() => onDelete(document.id)}
          className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
        >
          Excluir
        </button>
      </div>
    </div>
  );
}

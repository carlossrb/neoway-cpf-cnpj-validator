import { useState } from "react";
import { documentsApi } from "../services/api";
import type { Document } from "../types/document";

export default function ValidateDocument() {
  const [number, setNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [document, setDocument] = useState<Document | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setDocument(null);

    try {
      const result = await documentsApi.validate(number);
      setDocument(result);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Documento não encontrado ou inválido",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
        Validar Documento
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="validate-number"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            CPF ou CNPJ
          </label>
          <input
            type="text"
            id="validate-number"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="Ex: 111.444.777-35 ou 12.345.678/0001-90"
            required
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {loading ? "Validando..." : "Validar"}
        </button>
      </form>

      {error && (
        <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {document && (
        <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 dark:text-green-400 mb-2">
            Documento encontrado:
          </h3>
          <div className="space-y-1 text-sm text-green-700 dark:text-green-400">
            <p>
              <span className="font-medium">Número:</span>{" "}
              {document.formattedNumber}
            </p>
            <p>
              <span className="font-medium">Tipo:</span> {document.type}
            </p>
            <p>
              <span className="font-medium">Status:</span>{" "}
              {document.blocklist ? "Bloqueado" : "Ativo"}
            </p>
            <p>
              <span className="font-medium">Criado em:</span>{" "}
              {new Date(document.createdAt).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

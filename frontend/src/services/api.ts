import axios from "axios";
import type {
  Document,
  CreateDocumentDto,
  UpdateDocumentDto,
  QueryDocumentDto,
  DocumentsResponse,
} from "../types/document";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const documentsApi = {
  findAll: async (query?: QueryDocumentDto): Promise<DocumentsResponse> => {
    const response = await api.get<DocumentsResponse>("/documents", {
      params: query,
    });
    return response.data;
  },

  findOne: async (id: string): Promise<Document> => {
    const response = await api.get<Document>(`/documents/${id}`);
    return response.data;
  },

  validate: async (number: string): Promise<Document> => {
    const response = await api.get<Document>(`/documents/validate/${number}`);
    return response.data;
  },

  create: async (data: CreateDocumentDto): Promise<Document> => {
    const response = await api.post<Document>("/documents", data);
    return response.data;
  },

  update: async (id: string, data: UpdateDocumentDto): Promise<Document> => {
    const response = await api.patch<Document>(`/documents/${id}`, data);
    return response.data;
  },

  toggleBlocklist: async (id: string): Promise<Document> => {
    const response = await api.patch<Document>(`/documents/${id}/blocklist`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/documents/${id}`);
  },
};

export default api;

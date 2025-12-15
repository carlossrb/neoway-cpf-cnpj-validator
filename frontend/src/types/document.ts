export const DocumentType = {
  CPF: "CPF",
  CNPJ: "CNPJ",
} as const;

export type DocumentType = (typeof DocumentType)[keyof typeof DocumentType];

export const SortField = {
  CREATED_AT: "createdAt",
  UPDATED_AT: "updatedAt",
  NUMBER: "number",
  TYPE: "type",
} as const;

export type SortField = (typeof SortField)[keyof typeof SortField];

export const SortOrder = {
  ASC: "asc",
  DESC: "desc",
} as const;

export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

export interface Document {
  id: string;
  number: string;
  formattedNumber: string;
  type: DocumentType;
  blocklist: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocumentDto {
  number: string;
}

export interface UpdateDocumentDto {
  blocklist?: boolean;
}

export interface QueryDocumentDto {
  number?: string;
  type?: DocumentType;
  blocklist?: boolean;
  sortBy?: SortField;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export interface DocumentsResponse {
  data: Document[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

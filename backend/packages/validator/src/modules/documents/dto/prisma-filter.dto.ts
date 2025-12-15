import { DocumentType } from "@neoway/shared";
import { Prisma } from "@prisma/client";

export type DocumentWhereInput = Prisma.DocumentWhereInput;

export type DocumentOrderByInput =
  | Prisma.DocumentOrderByWithRelationInput
  | Prisma.DocumentOrderByWithRelationInput[];

export interface DocumentFilter {
  number?: {
    contains: string;
  };
  type?: DocumentType;
  blocklist?: boolean;
}

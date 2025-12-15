import { Expose } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { DocumentType, formatDocument } from "@neoway/shared";

export class DocumentResponseDto {
  @ApiProperty({
    description: "Document unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: "Document number (unformatted)",
    example: "11144477735",
  })
  @Expose()
  number: string;

  @ApiProperty({
    description: "Formatted document number",
    example: "111.444.777-35",
  })
  @Expose()
  formattedNumber: string;

  @ApiProperty({
    description: "Document type",
    enum: DocumentType,
    example: DocumentType.CPF,
  })
  @Expose()
  type: DocumentType;

  @ApiProperty({
    description: "Whether the document is in the blocklist",
    example: false,
  })
  @Expose()
  blocklist: boolean;

  @ApiProperty({
    description: "Document creation date",
    example: "2024-01-01T00:00:00.000Z",
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    description: "Document last update date",
    example: "2024-01-01T00:00:00.000Z",
  })
  @Expose()
  updatedAt: Date;

  constructor(partial: Partial<DocumentResponseDto>) {
    Object.assign(this, partial);
    this.formattedNumber = formatDocument(
      this.number,
      this.type as DocumentType,
    );
  }
}

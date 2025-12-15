import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiParam, ApiBody } from "@nestjs/swagger";
import { ApiTagWithDescription } from "@neoway/shared";
import { DocumentsService } from "./documents.service";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { UpdateDocumentDto } from "./dto/update-document.dto";
import { QueryDocumentDto } from "./dto/query-document.dto";
import { DocumentResponseDto } from "./dto/document-response.dto";

@ApiTagWithDescription(
  "Documents",
  "CPF/CNPJ document management operations including CRUD, validation, filtering, and blocklist functionality",
)
@Controller("documents")
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({
    summary: "Create a new document",
    description:
      "Creates a new CPF or CNPJ document. The document number is validated using the verification digit algorithm.",
  })
  @ApiResponse({
    status: 201,
    description: "Document created successfully",
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Invalid document number or verification digits",
  })
  @ApiResponse({
    status: 409,
    description: "Document already exists",
  })
  @ApiBody({ type: CreateDocumentDto })
  create(
    @Body() createDocumentDto: CreateDocumentDto,
  ): Promise<DocumentResponseDto> {
    return this.documentsService.create(createDocumentDto);
  }

  @Get()
  @ApiOperation({
    summary: "List documents",
    description:
      "Retrieves a paginated list of documents with optional filtering, sorting, and pagination.",
  })
  @ApiResponse({
    status: 200,
    description: "List of documents retrieved successfully",
    type: [DocumentResponseDto],
  })
  findAll(@Query() query: QueryDocumentDto) {
    return this.documentsService.findAll(query);
  }

  @Get("validate/:number")
  @ApiOperation({
    summary: "Validate and find document by number",
    description:
      "Validates a CPF or CNPJ number and retrieves the document if it exists in the database.",
  })
  @ApiParam({
    name: "number",
    description: "CPF or CNPJ number to validate and search",
    example: "11144477735",
  })
  @ApiResponse({
    status: 200,
    description: "Document found and validated",
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Invalid document number or verification digits",
  })
  @ApiResponse({
    status: 404,
    description: "Document not found",
  })
  validate(@Param("number") number: string): Promise<DocumentResponseDto> {
    return this.documentsService.findByNumber(number);
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get document by ID",
    description: "Retrieves a document by its unique identifier.",
  })
  @ApiParam({
    name: "id",
    description: "Document unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @ApiResponse({
    status: 200,
    description: "Document retrieved successfully",
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "Document not found",
  })
  findOne(@Param("id") id: string): Promise<DocumentResponseDto> {
    return this.documentsService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update document",
    description:
      "Updates a document. Currently only the blocklist status can be updated.",
  })
  @ApiParam({
    name: "id",
    description: "Document unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @ApiResponse({
    status: 200,
    description: "Document updated successfully",
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "Document not found",
  })
  @ApiBody({ type: UpdateDocumentDto })
  update(
    @Param("id") id: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
  ): Promise<DocumentResponseDto> {
    return this.documentsService.update(id, updateDocumentDto);
  }

  @Patch(":id/blocklist")
  @ApiOperation({
    summary: "Toggle blocklist status",
    description: "Toggles the blocklist status of a document.",
  })
  @ApiParam({
    name: "id",
    description: "Document unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @ApiResponse({
    status: 200,
    description: "Blocklist status toggled successfully",
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "Document not found",
  })
  toggleBlocklist(@Param("id") id: string): Promise<DocumentResponseDto> {
    return this.documentsService.toggleBlocklist(id);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete document",
    description: "Deletes a document from the database.",
  })
  @ApiParam({
    name: "id",
    description: "Document unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @ApiResponse({
    status: 204,
    description: "Document deleted successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Document not found",
  })
  remove(@Param("id") id: string): Promise<void> {
    return this.documentsService.remove(id);
  }
}

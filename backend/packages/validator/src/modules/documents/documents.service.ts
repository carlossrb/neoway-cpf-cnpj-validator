import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "@modules/prisma/prisma.service";
import { validateDocument, DocumentType } from "@neoway/shared";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { UpdateDocumentDto } from "./dto/update-document.dto";
import { QueryDocumentDto, SortOrder } from "./dto/query-document.dto";
import { DocumentResponseDto } from "./dto/document-response.dto";
import { QueryCounterService } from "../query-counter/query-counter.service";
import {
  DocumentWhereInput,
  DocumentOrderByInput,
} from "./dto/prisma-filter.dto";

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queryCounter: QueryCounterService,
  ) {}

  async create(
    createDocumentDto: CreateDocumentDto,
  ): Promise<DocumentResponseDto> {
    const validation = validateDocument(createDocumentDto.number);

    if (!validation.isValid || !validation.type) {
      throw new BadRequestException(
        "Invalid document. Please verify that the CPF/CNPJ is correct and has valid verification digits.",
      );
    }

    const existing = await this.prisma.document.findUnique({
      where: { number: validation.cleaned },
    });

    if (existing) {
      throw new ConflictException("Document already registered");
    }

    await this.queryCounter.increment();

    const document = await this.prisma.document.create({
      data: {
        number: validation.cleaned,
        type: validation.type,
        blocklist: false,
      },
    });

    return new DocumentResponseDto({
      ...document,
      type: document.type as DocumentType,
    });
  }

  async findAll(query: QueryDocumentDto): Promise<{
    data: DocumentResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    await this.queryCounter.increment();

    const {
      number,
      type,
      blocklist,
      sortBy,
      sortOrder,
      page = 1,
      limit = 10,
    } = query;

    const where: DocumentWhereInput = {};

    if (number) {
      const cleaned = number.replace(/\D/g, "");
      where.number = {
        contains: cleaned,
      };
    }

    if (type) {
      where.type = type;
    }

    if (blocklist !== undefined) {
      where.blocklist = blocklist;
    }

    const orderBy: DocumentOrderByInput = sortBy
      ? { [sortBy]: sortOrder || SortOrder.ASC }
      : { createdAt: SortOrder.DESC };

    const [documents, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.document.count({ where }),
    ]);

    return {
      data: documents.map(
        (doc) =>
          new DocumentResponseDto({
            ...doc,
            type: doc.type as DocumentType,
          }),
      ),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<DocumentResponseDto> {
    await this.queryCounter.increment();

    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    return new DocumentResponseDto({
      ...document,
      type: document.type as DocumentType,
    });
  }

  async findByNumber(number: string): Promise<DocumentResponseDto> {
    await this.queryCounter.increment();

    const validation = validateDocument(number);

    if (!validation.isValid || !validation.type) {
      throw new BadRequestException(
        "Invalid document. Please verify that the CPF/CNPJ is correct and has valid verification digits.",
      );
    }

    const document = await this.prisma.document.findUnique({
      where: { number: validation.cleaned },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    return new DocumentResponseDto({
      ...document,
      type: document.type as DocumentType,
    });
  }

  async update(
    id: string,
    updateDocumentDto: UpdateDocumentDto,
  ): Promise<DocumentResponseDto> {
    await this.queryCounter.increment();

    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    const updated = await this.prisma.document.update({
      where: { id },
      data: updateDocumentDto,
    });

    return new DocumentResponseDto({
      ...updated,
      type: updated.type as DocumentType,
    });
  }

  async remove(id: string): Promise<void> {
    await this.queryCounter.increment();

    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    await this.prisma.document.delete({
      where: { id },
    });
  }

  async toggleBlocklist(id: string): Promise<DocumentResponseDto> {
    await this.queryCounter.increment();

    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    const updated = await this.prisma.document.update({
      where: { id },
      data: { blocklist: !document.blocklist },
    });

    return new DocumentResponseDto({
      ...updated,
      type: updated.type as DocumentType,
    });
  }
}

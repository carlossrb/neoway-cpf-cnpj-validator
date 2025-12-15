import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  BadRequestException,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { DocumentsService } from "./documents.service";
import { DocumentType, validateDocument } from "@neoway/shared";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { UpdateDocumentDto } from "./dto/update-document.dto";
import { QueryDocumentDto, SortOrder } from "./dto/query-document.dto";

vi.mock("@neoway/shared", async () => {
  const actual = await vi.importActual("@neoway/shared");
  return {
    ...actual,
    validateDocument: vi.fn(),
  };
});

describe("DocumentsService", () => {
  let service: DocumentsService;

  const mockPrismaService = {
    document: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    $connect: vi.fn().mockResolvedValue(undefined),
    $disconnect: vi.fn().mockResolvedValue(undefined),
  };

  const mockQueryCounterService = {
    increment: vi.fn(),
    getCount: vi.fn(),
    getStartTime: vi.fn(),
    getUptime: vi.fn(),
  };

  const mockDocument = {
    id: "123e4567-e89b-12d3-a456-426614174000",
    number: "11144477735",
    type: DocumentType.CPF,
    blocklist: false,
    createdAt: new Date("2024-01-01T00:00:00.000Z"),
    updatedAt: new Date("2024-01-01T00:00:00.000Z"),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockQueryCounterService.increment.mockResolvedValue(undefined);
    mockPrismaService.document.findUnique.mockResolvedValue(null);
    mockPrismaService.document.findMany.mockResolvedValue([]);
    mockPrismaService.document.count.mockResolvedValue(0);
    mockPrismaService.document.create.mockResolvedValue(mockDocument);
    mockPrismaService.document.update.mockResolvedValue(mockDocument);
    mockPrismaService.document.delete.mockResolvedValue(mockDocument);

    service = new DocumentsService(
      mockPrismaService as any,
      mockQueryCounterService as any,
    );
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    const createDto: CreateDocumentDto = {
      number: "111.444.777-35",
    };

    it("should create a document successfully", async () => {
      const mockValidation = {
        isValid: true,
        type: DocumentType.CPF,
        cleaned: "11144477735",
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);
      mockPrismaService.document.findUnique.mockResolvedValue(null);
      mockPrismaService.document.create.mockResolvedValue(mockDocument);

      const result = await service.create(createDto);

      expect(validateDocument).toHaveBeenCalledWith(createDto.number);
      expect(mockPrismaService.document.findUnique).toHaveBeenCalledWith({
        where: { number: mockValidation.cleaned },
      });
      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(mockPrismaService.document.create).toHaveBeenCalledWith({
        data: {
          number: mockValidation.cleaned,
          type: mockValidation.type,
          blocklist: false,
        },
      });
      expect(result).toBeInstanceOf(Object);
      expect(result.number).toBe(mockDocument.number);
      expect(result.type).toBe(mockDocument.type);
    });

    it("should throw BadRequestException for invalid document", async () => {
      const mockValidation = {
        isValid: false,
        type: null,
        cleaned: "11144477735",
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(createDto)).rejects.toThrow(
        "Invalid document. Please verify that the CPF/CNPJ is correct and has valid verification digits.",
      );

      expect(mockPrismaService.document.findUnique).not.toHaveBeenCalled();
      expect(mockPrismaService.document.create).not.toHaveBeenCalled();
    });

    it("should throw ConflictException when document already exists", async () => {
      const mockValidation = {
        isValid: true,
        type: DocumentType.CPF,
        cleaned: "11144477735",
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);
      mockPrismaService.document.findUnique.mockResolvedValue(mockDocument);

      await expect(service.create(createDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.create(createDto)).rejects.toThrow(
        "Document already registered",
      );

      expect(mockPrismaService.document.create).not.toHaveBeenCalled();
    });

    it("should handle CNPJ documents", async () => {
      const cnpjDto: CreateDocumentDto = {
        number: "11.222.333/0001-81",
      };

      const mockValidation = {
        isValid: true,
        type: DocumentType.CNPJ,
        cleaned: "11222333000181",
      };

      const mockCnpjDocument = {
        ...mockDocument,
        number: "11222333000181",
        type: DocumentType.CNPJ,
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);
      mockPrismaService.document.findUnique.mockResolvedValue(null);
      mockPrismaService.document.create.mockResolvedValue(mockCnpjDocument);

      const result = await service.create(cnpjDto);

      expect(result.type).toBe(DocumentType.CNPJ);
      expect(result.number).toBe("11222333000181");
    });
  });

  describe("findAll", () => {
    it("should return paginated documents with default values", async () => {
      const query: QueryDocumentDto = {};
      const mockDocuments = [mockDocument];

      mockPrismaService.document.findMany.mockResolvedValue(mockDocuments);
      mockPrismaService.document.count.mockResolvedValue(1);

      const result = await service.findAll(query);

      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: SortOrder.DESC },
        skip: 0,
        take: 10,
      });
      expect(mockPrismaService.document.count).toHaveBeenCalledWith({
        where: {},
      });
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it("should filter by number", async () => {
      const query: QueryDocumentDto = {
        number: "111.444.777-35",
      };

      mockPrismaService.document.findMany.mockResolvedValue([mockDocument]);
      mockPrismaService.document.count.mockResolvedValue(1);

      await service.findAll(query);

      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {
          number: {
            contains: "11144477735",
          },
        },
        orderBy: { createdAt: SortOrder.DESC },
        skip: 0,
        take: 10,
      });
    });

    it("should filter by type", async () => {
      const query: QueryDocumentDto = {
        type: DocumentType.CPF,
      };

      mockPrismaService.document.findMany.mockResolvedValue([mockDocument]);
      mockPrismaService.document.count.mockResolvedValue(1);

      await service.findAll(query);

      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {
          type: DocumentType.CPF,
        },
        orderBy: { createdAt: SortOrder.DESC },
        skip: 0,
        take: 10,
      });
    });

    it("should filter by blocklist", async () => {
      const query: QueryDocumentDto = {
        blocklist: false,
      };

      mockPrismaService.document.findMany.mockResolvedValue([mockDocument]);
      mockPrismaService.document.count.mockResolvedValue(1);

      await service.findAll(query);

      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {
          blocklist: false,
        },
        orderBy: { createdAt: SortOrder.DESC },
        skip: 0,
        take: 10,
      });
    });

    it("should handle pagination", async () => {
      const query: QueryDocumentDto = {
        page: 2,
        limit: 5,
      };

      mockPrismaService.document.findMany.mockResolvedValue([]);
      mockPrismaService.document.count.mockResolvedValue(10);

      const result = await service.findAll(query);

      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: SortOrder.DESC },
        skip: 5,
        take: 5,
      });
      expect(result.page).toBe(2);
      expect(result.limit).toBe(5);
      expect(result.totalPages).toBe(2);
    });

    it("should handle custom sorting", async () => {
      const query: QueryDocumentDto = {
        sortBy: "number" as any,
        sortOrder: SortOrder.ASC,
      };

      mockPrismaService.document.findMany.mockResolvedValue([mockDocument]);
      mockPrismaService.document.count.mockResolvedValue(1);

      await service.findAll(query);

      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { number: SortOrder.ASC },
        skip: 0,
        take: 10,
      });
    });

    it("should combine multiple filters", async () => {
      const query: QueryDocumentDto = {
        number: "111",
        type: DocumentType.CPF,
        blocklist: false,
        page: 1,
        limit: 20,
      };

      mockPrismaService.document.findMany.mockResolvedValue([mockDocument]);
      mockPrismaService.document.count.mockResolvedValue(1);

      await service.findAll(query);

      expect(mockPrismaService.document.findMany).toHaveBeenCalledWith({
        where: {
          number: {
            contains: "111",
          },
          type: DocumentType.CPF,
          blocklist: false,
        },
        orderBy: { createdAt: SortOrder.DESC },
        skip: 0,
        take: 20,
      });
    });
  });

  describe("findOne", () => {
    it("should return a document by id", async () => {
      const id = "123e4567-e89b-12d3-a456-426614174000";

      mockPrismaService.document.findUnique.mockResolvedValue(mockDocument);

      const result = await service.findOne(id);

      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(mockPrismaService.document.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(result).toBeInstanceOf(Object);
      expect(result.id).toBe(mockDocument.id);
      expect(result.number).toBe(mockDocument.number);
    });

    it("should throw NotFoundException when document does not exist", async () => {
      const id = "non-existent-id";

      mockPrismaService.document.findUnique.mockResolvedValue(null);

      await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(id)).rejects.toThrow("Document not found");
    });
  });

  describe("findByNumber", () => {
    it("should return a document by number", async () => {
      const number = "111.444.777-35";
      const mockValidation = {
        isValid: true,
        type: DocumentType.CPF,
        cleaned: "11144477735",
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);
      mockPrismaService.document.findUnique.mockResolvedValue(mockDocument);

      const result = await service.findByNumber(number);

      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(validateDocument).toHaveBeenCalledWith(number);
      expect(mockPrismaService.document.findUnique).toHaveBeenCalledWith({
        where: { number: mockValidation.cleaned },
      });
      expect(result).toBeInstanceOf(Object);
      expect(result.number).toBe(mockDocument.number);
    });

    it("should throw BadRequestException for invalid document", async () => {
      const number = "invalid-document";
      const mockValidation = {
        isValid: false,
        type: null,
        cleaned: "invalid",
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);

      await expect(service.findByNumber(number)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.findByNumber(number)).rejects.toThrow(
        "Invalid document. Please verify that the CPF/CNPJ is correct and has valid verification digits.",
      );

      expect(mockPrismaService.document.findUnique).not.toHaveBeenCalled();
    });

    it("should throw NotFoundException when document does not exist", async () => {
      const number = "111.444.777-35";
      const mockValidation = {
        isValid: true,
        type: DocumentType.CPF,
        cleaned: "11144477735",
      };

      vi.mocked(validateDocument).mockReturnValue(mockValidation);
      mockPrismaService.document.findUnique.mockResolvedValue(null);

      await expect(service.findByNumber(number)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findByNumber(number)).rejects.toThrow(
        "Document not found",
      );
    });
  });

  describe("update", () => {
    it("should update a document successfully", async () => {
      const id = "123e4567-e89b-12d3-a456-426614174000";
      const updateDto: UpdateDocumentDto = {
        blocklist: true,
      };

      const updatedDocument = {
        ...mockDocument,
        blocklist: true,
        updatedAt: new Date("2024-01-02T00:00:00.000Z"),
      };

      mockPrismaService.document.findUnique.mockResolvedValue(mockDocument);
      mockPrismaService.document.update.mockResolvedValue(updatedDocument);

      const result = await service.update(id, updateDto);

      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(mockPrismaService.document.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(mockPrismaService.document.update).toHaveBeenCalledWith({
        where: { id },
        data: updateDto,
      });
      expect(result.blocklist).toBe(true);
    });

    it("should throw NotFoundException when document does not exist", async () => {
      const id = "non-existent-id";
      const updateDto: UpdateDocumentDto = {
        blocklist: true,
      };

      mockPrismaService.document.findUnique.mockResolvedValue(null);

      await expect(service.update(id, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.update(id, updateDto)).rejects.toThrow(
        "Document not found",
      );

      expect(mockPrismaService.document.update).not.toHaveBeenCalled();
    });
  });

  describe("remove", () => {
    it("should delete a document successfully", async () => {
      const id = "123e4567-e89b-12d3-a456-426614174000";

      mockPrismaService.document.findUnique.mockResolvedValue(mockDocument);
      mockPrismaService.document.delete.mockResolvedValue(mockDocument);

      await service.remove(id);

      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(mockPrismaService.document.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(mockPrismaService.document.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it("should throw NotFoundException when document does not exist", async () => {
      const id = "non-existent-id";

      mockPrismaService.document.findUnique.mockResolvedValue(null);

      await expect(service.remove(id)).rejects.toThrow(NotFoundException);
      await expect(service.remove(id)).rejects.toThrow("Document not found");

      expect(mockPrismaService.document.delete).not.toHaveBeenCalled();
    });
  });

  describe("toggleBlocklist", () => {
    it("should toggle blocklist from false to true", async () => {
      const id = "123e4567-e89b-12d3-a456-426614174000";

      const updatedDocument = {
        ...mockDocument,
        blocklist: true,
        updatedAt: new Date("2024-01-02T00:00:00.000Z"),
      };

      mockPrismaService.document.findUnique.mockResolvedValue(mockDocument);
      mockPrismaService.document.update.mockResolvedValue(updatedDocument);

      const result = await service.toggleBlocklist(id);

      expect(mockQueryCounterService.increment).toHaveBeenCalled();
      expect(mockPrismaService.document.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(mockPrismaService.document.update).toHaveBeenCalledWith({
        where: { id },
        data: { blocklist: true },
      });
      expect(result.blocklist).toBe(true);
    });

    it("should toggle blocklist from true to false", async () => {
      const id = "123e4567-e89b-12d3-a456-426614174000";

      const blockedDocument = {
        ...mockDocument,
        blocklist: true,
      };

      const updatedDocument = {
        ...blockedDocument,
        blocklist: false,
        updatedAt: new Date("2024-01-02T00:00:00.000Z"),
      };

      mockPrismaService.document.findUnique.mockResolvedValue(blockedDocument);
      mockPrismaService.document.update.mockResolvedValue(updatedDocument);

      const result = await service.toggleBlocklist(id);

      expect(mockPrismaService.document.update).toHaveBeenCalledWith({
        where: { id },
        data: { blocklist: false },
      });
      expect(result.blocklist).toBe(false);
    });

    it("should throw NotFoundException when document does not exist", async () => {
      const id = "non-existent-id";

      mockPrismaService.document.findUnique.mockResolvedValue(null);

      await expect(service.toggleBlocklist(id)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.toggleBlocklist(id)).rejects.toThrow(
        "Document not found",
      );

      expect(mockPrismaService.document.update).not.toHaveBeenCalled();
    });
  });
});

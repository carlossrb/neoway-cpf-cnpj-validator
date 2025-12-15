import { describe, it, expect } from "vitest";
import {
  validateCPF,
  validateCNPJ,
  validateDocument,
  DocumentType,
  formatCPF,
  formatCNPJ,
  formatDocument,
} from "./document-validator";

describe("DocumentValidator", () => {
  describe("validateCPF", () => {
    it("should validate valid CPF", () => {
      expect(validateCPF("11144477735")).toBe(true);
      expect(validateCPF("111.444.777-35")).toBe(true);
    });

    it("should reject invalid CPF", () => {
      expect(validateCPF("11144477734")).toBe(false);
      expect(validateCPF("12345678901")).toBe(false);
    });

    it("should reject CPF with all digits equal", () => {
      expect(validateCPF("11111111111")).toBe(false);
      expect(validateCPF("00000000000")).toBe(false);
    });

    it("should reject CPF with incorrect length", () => {
      expect(validateCPF("123456789")).toBe(false);
      expect(validateCPF("123456789012")).toBe(false);
    });
  });

  describe("validateCNPJ", () => {
    it("should validate valid CNPJ", () => {
      expect(validateCNPJ("11222333000181")).toBe(true);
      expect(validateCNPJ("11.222.333/0001-81")).toBe(true);
    });

    it("should reject invalid CNPJ", () => {
      expect(validateCNPJ("11222333000180")).toBe(false);
      expect(validateCNPJ("12345678000190")).toBe(false);
    });

    it("should reject CNPJ with all digits equal", () => {
      expect(validateCNPJ("11111111111111")).toBe(false);
      expect(validateCNPJ("00000000000000")).toBe(false);
    });

    it("should reject CNPJ with incorrect length", () => {
      expect(validateCNPJ("1234567890123")).toBe(false);
      expect(validateCNPJ("123456789012345")).toBe(false);
    });
  });

  describe("validateDocument", () => {
    it("should validate and identify CPF", () => {
      const result = validateDocument("11144477735");
      expect(result.isValid).toBe(true);
      expect(result.type).toBe(DocumentType.CPF);
      expect(result.cleaned).toBe("11144477735");
    });

    it("should validate and identify CNPJ", () => {
      const result = validateDocument("11222333000181");
      expect(result.isValid).toBe(true);
      expect(result.type).toBe(DocumentType.CNPJ);
      expect(result.cleaned).toBe("11222333000181");
    });

    it("should reject invalid document", () => {
      const result = validateDocument("123456789");
      expect(result.isValid).toBe(false);
      expect(result.type).toBe(null);
    });

    it("should clean non-numeric characters", () => {
      const result = validateDocument("111.444.777-35");
      expect(result.cleaned).toBe("11144477735");
    });
  });

  describe("formatCPF", () => {
    it("should format CPF correctly", () => {
      expect(formatCPF("11144477735")).toBe("111.444.777-35");
    });

    it("should return original if not a valid CPF", () => {
      expect(formatCPF("123")).toBe("123");
    });
  });

  describe("formatCNPJ", () => {
    it("should format CNPJ correctly", () => {
      expect(formatCNPJ("11222333000181")).toBe("11.222.333/0001-81");
    });

    it("should return original if not a valid CNPJ", () => {
      expect(formatCNPJ("123")).toBe("123");
    });
  });

  describe("formatDocument", () => {
    it("should format CPF", () => {
      expect(formatDocument("11144477735", DocumentType.CPF)).toBe(
        "111.444.777-35",
      );
    });

    it("should format CNPJ", () => {
      expect(formatDocument("11222333000181", DocumentType.CNPJ)).toBe(
        "11.222.333/0001-81",
      );
    });
  });
});

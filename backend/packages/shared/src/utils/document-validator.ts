/**
 * Validação de CPF/CNPJ com cálculo de dígito verificador
 */

export enum DocumentType {
  CPF = "CPF",
  CNPJ = "CNPJ",
}

/**
 * Remove caracteres não numéricos de uma string
 */
function cleanDocument(document: string): string {
  return document.replace(/\D/g, "");
}

/**
 * Valida se um CPF é válido através do cálculo dos dígitos verificadores
 */
export function validateCPF(cpf: string): boolean {
  const cleaned = cleanDocument(cpf);

  if (cleaned.length !== 11) {
    return false;
  }

  if (/^(\d)\1{10}$/.test(cleaned)) {
    return false;
  }

  const firstSum = Array.from({ length: 9 }, (_, i) => i).reduce(
    (sum, i) => sum + parseInt(cleaned.charAt(i)) * (10 - i),
    0,
  );
  const firstDigit = 11 - (firstSum % 11) >= 10 ? 0 : 11 - (firstSum % 11);
  if (firstDigit !== parseInt(cleaned.charAt(9))) {
    return false;
  }

  const secondSum = Array.from({ length: 10 }, (_, i) => i).reduce(
    (sum, i) => sum + parseInt(cleaned.charAt(i)) * (11 - i),
    0,
  );
  const secondDigit = 11 - (secondSum % 11) >= 10 ? 0 : 11 - (secondSum % 11);
  if (secondDigit !== parseInt(cleaned.charAt(10))) {
    return false;
  }

  return true;
}

/**
 * Valida se um CNPJ é válido através do cálculo dos dígitos verificadores
 */
export function validateCNPJ(cnpj: string): boolean {
  const cleaned = cleanDocument(cnpj);

  if (cleaned.length !== 14) {
    return false;
  }

  if (/^(\d)\1{13}$/.test(cleaned)) {
    return false;
  }

  // Calcula o primeiro dígito verificador
  const calculateFirstDigit = (numbers: string): number => {
    const weights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const sum = numbers
      .split("")
      .map((char, index) => parseInt(char) * weights[index])
      .reduce((acc, val) => acc + val, 0);
    return sum % 11 < 2 ? 0 : 11 - (sum % 11);
  };

  const firstNumbers = cleaned.substring(0, 12);
  const digits = cleaned.substring(12);
  const firstDigit = calculateFirstDigit(firstNumbers);

  if (firstDigit !== parseInt(digits.charAt(0))) {
    return false;
  }

  // Calcula o segundo dígito verificador
  const calculateSecondDigit = (numbers: string): number => {
    const weights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const sum = numbers
      .split("")
      .map((char, index) => parseInt(char) * weights[index])
      .reduce((acc, val) => acc + val, 0);
    return sum % 11 < 2 ? 0 : 11 - (sum % 11);
  };

  const secondNumbers = cleaned.substring(0, 13);
  const secondDigit = calculateSecondDigit(secondNumbers);

  if (secondDigit !== parseInt(digits.charAt(1))) {
    return false;
  }

  return true;
}

/**
 * Detecta o tipo de documento (CPF ou CNPJ) e valida
 */
export function validateDocument(document: string): {
  isValid: boolean;
  type: DocumentType | null;
  cleaned: string;
} {
  const cleaned = cleanDocument(document);

  if (cleaned.length === 11) {
    return {
      isValid: validateCPF(cleaned),
      type: DocumentType.CPF,
      cleaned,
    };
  }

  if (cleaned.length === 14) {
    return {
      isValid: validateCNPJ(cleaned),
      type: DocumentType.CNPJ,
      cleaned,
    };
  }

  return {
    isValid: false,
    type: null,
    cleaned,
  };
}

/**
 * Formata CPF para exibição (XXX.XXX.XXX-XX)
 */
export function formatCPF(cpf: string): string {
  const cleaned = cleanDocument(cpf);
  if (cleaned.length !== 11) return cpf;
  return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

/**
 * Formata CNPJ para exibição (XX.XXX.XXX/XXXX-XX)
 */
export function formatCNPJ(cnpj: string): string {
  const cleaned = cleanDocument(cnpj);
  if (cleaned.length !== 14) return cnpj;
  return cleaned.replace(
    /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
    "$1.$2.$3/$4-$5",
  );
}

/**
 * Formata documento (CPF ou CNPJ) para exibição
 */
export function formatDocument(document: string, type: DocumentType): string {
  if (type === DocumentType.CPF) {
    return formatCPF(document);
  }
  return formatCNPJ(document);
}

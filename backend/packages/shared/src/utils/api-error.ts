import { HttpException, HttpStatus } from "@nestjs/common";

export enum ApiErrorCode {
  INTERNAL_ERROR = "INTERNAL_ERROR",
  RESOURCE_NOT_FOUND = "RESOURCE_NOT_FOUND",
  VALIDATION_FAILED = "VALIDATION_FAILED",
}

export class ApiError extends HttpException {
  constructor(
    code: ApiErrorCode,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    message?: string,
  ) {
    super(
      {
        code,
        message: message ?? HttpStatus[status] ?? "Request failed",
      },
      status,
    );
  }
}

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from "@nestjs/common";
import { Request, Response } from "express";
import { Prisma } from "@prisma/client";

type PrismaErrors =
  | Prisma.PrismaClientKnownRequestError
  | Prisma.PrismaClientValidationError
  | Prisma.PrismaClientUnknownRequestError
  | Prisma.PrismaClientRustPanicError;

@Catch(
  Prisma.PrismaClientKnownRequestError,
  Prisma.PrismaClientValidationError,
  Prisma.PrismaClientUnknownRequestError,
  Prisma.PrismaClientRustPanicError,
)
export class PrismaExceptionFilter implements ExceptionFilter<PrismaErrors> {
  catch(exception: PrismaErrors, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const { status, code, message } = this.mapError(exception);

    res.status(status).json({
      code,
      message,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
  }

  private mapError(error: PrismaErrors): {
    status: HttpStatus;
    code: string;
    message: string;
  } {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          status: HttpStatus.CONFLICT,
          code: error.code,
          message: `Unique constraint failed on fields: ${(error.meta?.target as string[])?.join(", ")}`,
        };
      }

      if (error.code === "P2025") {
        return {
          status: HttpStatus.NOT_FOUND,
          code: error.code,
          message: "Record not found",
        };
      }

      return {
        status: HttpStatus.BAD_REQUEST,
        code: error.code,
        message: error.message,
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      code: "PRISMA_ERROR",
      message: error.message,
    };
  }
}

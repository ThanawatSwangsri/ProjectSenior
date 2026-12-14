import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

/**
 * Maps Prisma database errors to clear, standardized HTTP error responses.
 */
@Catch(Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientInitializationError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(
    exception: Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientInitializationError,
    host: ArgumentsHost,
  ): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let error = 'Internal Server Error';
    let message = 'An unexpected database error occurred.';

    if (exception instanceof Prisma.PrismaClientInitializationError) {
      statusCode = HttpStatus.SERVICE_UNAVAILABLE;
      error = 'Service Unavailable';
      message = 'Unable to connect to the database service.';
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002': {
          statusCode = HttpStatus.CONFLICT;
          error = 'Conflict';
          const target = Array.isArray(exception.meta?.target)
            ? exception.meta.target.join(', ')
            : String(exception.meta?.target ?? 'record');
          message = `A duplicate value already exists for: ${target}.`;
          break;
        }
        case 'P2025':
          statusCode = HttpStatus.NOT_FOUND;
          error = 'Not Found';
          message = 'The requested database record was not found.';
          break;
        case 'P2003':
          statusCode = HttpStatus.BAD_REQUEST;
          error = 'Bad Request';
          message = 'Invalid foreign key reference provided.';
          break;
        default:
          statusCode = HttpStatus.BAD_REQUEST;
          error = 'Database Request Error';
          message = `Database operation failed (${exception.code}).`;
          break;
      }
    }

    response.status(statusCode).json({
      statusCode,
      error,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}

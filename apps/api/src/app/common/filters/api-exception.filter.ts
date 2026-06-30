import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { ApiErrorDetails, ApiErrorResponse } from '@cifraup/contracts';
import type { FastifyReply } from 'fastify';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    const message = this.resolveMessage(exceptionResponse);
    const code = this.resolveErrorCode(status, exception);
    const details = this.resolveErrorDetails(exceptionResponse);

    const body: ApiErrorResponse = {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    };

    response.status(status).send(body);
  }

  private resolveMessage(exceptionResponse: string | object | null): string {
    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }

    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      const { message } = exceptionResponse;

      if (Array.isArray(message)) {
        return message.join(', ');
      }

      return String(message);
    }

    return 'Unexpected server error';
  }

  private resolveErrorDetails(
    exceptionResponse: string | object | null
  ): ApiErrorDetails | undefined {
    if (typeof exceptionResponse !== 'object' || exceptionResponse === null) {
      return undefined;
    }

    if ('details' in exceptionResponse && exceptionResponse.details !== undefined) {
      return exceptionResponse.details as ApiErrorDetails;
    }

    if ('message' in exceptionResponse && Array.isArray(exceptionResponse.message)) {
      return exceptionResponse.message;
    }

    return undefined;
  }

  private resolveErrorCode(status: number, exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (
        typeof response === 'object' &&
        response !== null &&
        'code' in response &&
        typeof response.code === 'string'
      ) {
        return response.code;
      }
    }

    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'validation_error';
      case HttpStatus.UNAUTHORIZED:
        return 'unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'forbidden';
      case HttpStatus.NOT_FOUND:
        return 'not_found';
      case HttpStatus.NOT_IMPLEMENTED:
        return 'not_implemented';
      default:
        return 'internal_error';
    }
  }
}
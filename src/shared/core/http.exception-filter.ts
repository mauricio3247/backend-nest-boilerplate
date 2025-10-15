import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AsyncLocalStorage } from 'node:async_hooks';
import { LoggerService } from '../logger/logger.service';
import { ErrorApp } from '../error/error-app';
import { ALS_TOKEN } from '../constants/symbol';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly logger: LoggerService,
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string | string[] }>,
  ) {
    this.logger.setContext(HttpExceptionFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();
    const requestId = this.als.getStore()?.requestId || 'N/A';

    let statusCode: number;
    let code: string;
    let message: string;

    if (exception instanceof ErrorApp) {
      statusCode = exception.httpStatus;
      code = exception.code;
      message = exception.message;

      this.logger.error(
        `ErrorApp: ${message}`,
        JSON.stringify(
          {
            errorCode: exception.errorCode,
            code,
            httpStatus: statusCode,
            context: exception.context,
            path: request.url,
            method: request.method,
            requestId,
            stack: exception.stack,
            cause: exception.cause?.message,
          },
          null,
          2,
        ),
      );
    } else if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      code = HttpStatus[statusCode] || 'UNKNOWN_ERROR';
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message || exception.message;

      this.logger.warn(
        `HttpException: ${message}`,
        JSON.stringify(
          { statusCode, path: request.url, method: request.method, requestId },
          null,
          2,
        ),
      );
    } else {
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      code = 'INTERNAL_SERVER_ERROR';
      message = 'Internal Server Error';

      this.logger.error(
        'Unhandled Exception',
        JSON.stringify(
          {
            error: exception instanceof Error ? exception.message : exception,
            path: request.url,
            method: request.method,
            requestId,
            stack: exception instanceof Error ? exception.stack : undefined,
          },
          null,
          2,
        ),
      );
    }

    const responseBody = {
      statusCode,
      code,
      message,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(request),
      requestId,
    };

    httpAdapter.reply(response, responseBody, statusCode);
  }
}

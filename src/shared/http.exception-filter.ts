import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { Request, Response } from 'express';
import { LoggerService } from './logger.service';
import { ErrorApp } from './error/error-app';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {

  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(HttpExceptionFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost;

    const ctx = host.switchToHttp();


    const hasAnErrorHandled = exception instanceof ErrorApp;

    if (hasAnErrorHandled) {
      const errorApp = exception as ErrorApp;
      const responseBody = errorApp.getErrorResponse();
      this.logger.error(`Error handled: ${this.tryParseJsonStringify(responseBody)} - Details: ${this.tryParseJsonStringify(errorApp.details)}`);
      httpAdapter.reply(ctx.getResponse(), responseBody, errorApp.httpStatus);
    } else {
      this.logger.error(exception);
      const httpStatus =
        exception instanceof HttpException
          ? exception.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;
      const responseBody = {
        statusCode: httpStatus,
        timestamp: new Date().toISOString(),
        path: httpAdapter.getRequestUrl(ctx.getRequest()),
      };

      httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
    }
  }

  private tryParseJsonStringify (str: any) {
    try {
      return JSON.stringify(str);
    } catch {
      return str;
    }
  }
}
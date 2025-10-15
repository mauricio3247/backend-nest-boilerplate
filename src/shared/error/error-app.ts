import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES, ErrorCode } from './error-codes';

export interface ErrorContext {
  [key: string]: unknown;
}

export class ErrorApp extends Error {
  readonly errorCode: ErrorCode;
  readonly httpStatus: HttpStatus;
  readonly code: string;
  readonly timestamp: Date;
  readonly context?: ErrorContext;
  readonly cause?: Error;

  constructor(
    errorCode: ErrorCode,
    message?: string,
    context?: ErrorContext,
    cause?: Error,
  ) {
    super(message);

    const [status, code] = ERROR_CODES[errorCode];

    this.name = 'ErrorApp';
    this.errorCode = errorCode;
    this.httpStatus = status;
    this.code = code;
    this.timestamp = new Date();
    this.context = context;
    this.cause = cause;

    if (cause?.stack) {
      this.stack = cause.stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

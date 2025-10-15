import { Injectable } from '@nestjs/common';
import { ErrorApp, ErrorContext } from './error-app';
import { ErrorCode } from './error-codes';

@Injectable()
export class ErrorAppService {
  throw(
    errorCode: ErrorCode,
    message?: string,
    context?: ErrorContext,
    cause?: Error,
  ): never {
    throw new ErrorApp(errorCode, message, context, cause);
  }

  badRequest(message: string, context?: ErrorContext): never {
    throw new ErrorApp('GENERIC_BAD_REQUEST', message, context);
  }

  unauthorized(message = 'Unauthorized', context?: ErrorContext): never {
    throw new ErrorApp('GENERIC_UNAUTHORIZED', message, context);
  }

  forbidden(message = 'Forbidden', context?: ErrorContext): never {
    throw new ErrorApp('GENERIC_FORBIDDEN', message, context);
  }

  notFound(resource: string, context?: ErrorContext): never {
    throw new ErrorApp('RESOURCE_NOT_FOUND', `${resource} not found`, context);
  }

  conflict(message: string, context?: ErrorContext): never {
    throw new ErrorApp('GENERIC_CONFLICT', message, context);
  }

  internal(
    message = 'Internal Server Error',
    context?: ErrorContext,
    cause?: Error,
  ): never {
    throw new ErrorApp('GENERIC_INTERNAL_SERVER', message, context, cause);
  }
}

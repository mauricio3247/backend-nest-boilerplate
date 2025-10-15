import {
  Injectable,
  LoggerService as ILoggerService,
  Inject,
  ConsoleLogger,
  Scope,
} from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { ALS_TOKEN } from '@shared/constants/symbol';

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService extends ConsoleLogger {
  constructor(
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string | string[] }>,
  ) {
    super({ json: true });
  }

  log(message: string, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    super.log({ content: message, context, requestId });
  }

  error(message: any, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    const timestamp = new Date().toISOString();
    const logObject = {
      level: 'error',
      timestamp,
      message: message instanceof Error ? message.message : message,
      context,
      requestId,
      ...(message instanceof Error && { stack: message.stack }),
    };
    super.error(logObject);
  }

  warn(message: string, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    super.warn(message, { context, requestId });
  }

  debug(message: string, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    super.debug(message, { context, requestId });
  }

  verbose(message: string, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    super.verbose(message, { context, requestId });
  }
}

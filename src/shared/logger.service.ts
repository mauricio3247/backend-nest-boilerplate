import { Injectable, LoggerService as ILoggerService, Inject, ConsoleLogger, Scope } from "@nestjs/common";
import { AsyncLocalStorage } from "node:async_hooks";
import { ALS_TOKEN } from "./symbol";

@Injectable({scope: Scope.TRANSIENT})
export class LoggerService extends ConsoleLogger {

  constructor(
    @Inject(ALS_TOKEN) private readonly als: AsyncLocalStorage<{ requestId: string | string[] }>,
  ) {
    super({ json: true });
  }

  log (message: string, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    super.log({content: message,  context, requestId });
  }

  error(message: string, context?: string | object) {
    const requestId = this.als.getStore()?.['requestId'];
    super.error(message, { context, requestId });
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
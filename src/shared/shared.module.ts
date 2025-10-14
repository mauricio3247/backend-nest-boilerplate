import { Global, Module } from "@nestjs/common";
import { AsyncLocalStorage } from "node:async_hooks";
import { ALS_TOKEN } from "./constants/symbol";
import { ErrorModule } from "./error/error.module";
import { LoggerService } from "./logger/logger.service";

@Global()
@Module({
  imports: [
    ErrorModule,
  ],
  providers: [
    {
      provide: ALS_TOKEN,
      useValue: new AsyncLocalStorage<{ requestId: string | string[] }>(),
    },
    LoggerService,
  ],
  exports: [ALS_TOKEN, ErrorModule, LoggerService],
})
export class SharedModule { }
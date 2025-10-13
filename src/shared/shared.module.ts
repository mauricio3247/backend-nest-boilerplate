import { Global, Module } from "@nestjs/common";
import { LoggerService } from "./logger.service";
import { AsyncLocalStorage } from "node:async_hooks";
import { ALS_TOKEN } from "./constants/symbol";
import { ErrorModule } from "./error/error.module";

@Global()
@Module({
  imports: [
    ErrorModule,
  ],
  providers: [
    LoggerService,
    {
      provide: ALS_TOKEN,
      useValue: new AsyncLocalStorage<{ requestId: string | string[] }>(),
    }
  ],
  exports: [LoggerService, ALS_TOKEN, ErrorModule],
})
export class SharedModule { }
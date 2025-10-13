import { Module } from "@nestjs/common";
import { LoggerService } from "./logger.service";
import { AsyncLocalStorage } from "node:async_hooks";
import { ALS_TOKEN } from "./constants/symbol";

@Module({
  imports: [],
  providers: [
    LoggerService,
    {
      provide: ALS_TOKEN,
      useValue: new AsyncLocalStorage<{ requestId: string | string[] }>(),
    }
  ],
  exports: [LoggerService, ALS_TOKEN]
})
export class SharedModule { }
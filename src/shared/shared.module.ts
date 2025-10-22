import { Global, Module } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { ALS_TOKEN } from './constants/symbol';
import { ErrorModule } from './error/error.module';
import { LoggerService } from './logger/logger.service';
import { ConfigModule } from './config/config.module';
import { HttpConnectorService } from './http-conector/http-conector.service';
import { AuthModule } from './auth/auth.module';

@Global()
@Module({
  imports: [ErrorModule, ConfigModule, AuthModule],
  providers: [
    {
      provide: ALS_TOKEN,
      useValue: new AsyncLocalStorage<{ requestId: string | string[] }>(),
    },
    LoggerService,
    HttpConnectorService,
  ],
  exports: [
    ALS_TOKEN,
    ErrorModule,
    LoggerService,
    ConfigModule,
    HttpConnectorService,
    AuthModule,
  ],
})
export class SharedModule {}

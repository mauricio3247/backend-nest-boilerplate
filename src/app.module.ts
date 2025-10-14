import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ContextRequestMiddleware } from './shared/core/context-request.middleware';
import { SharedModule } from './shared/shared.module';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './shared/core/http.exception-filter';

@Module({
  imports: [SharedModule],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    AppService],
})
export class AppModule implements NestModule {


  configure(
    consumer: MiddlewareConsumer,
  ) {
    consumer
      .apply(ContextRequestMiddleware)
      .forRoutes('*');
  }

}

import { Inject, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ContextRequestMiddleware } from './shared/core/context-request.middleware';
import { SharedModule } from './shared/shared.module';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './shared/core/http.exception-filter';
import { UserModule } from './user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigAppService } from '@shared/config/config-app.service';

@Module({
  imports: [
    SharedModule,
    MongooseModule.forRootAsync({
      imports: [],
      inject: [ConfigAppService],
      useFactory: (config: ConfigAppService) => ({
        uri: config.get('MONGODB_URI'),
      }),
    }),
    UserModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    AppService,

  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ContextRequestMiddleware).forRoutes('*');
  }
}

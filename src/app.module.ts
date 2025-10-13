import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ContextRequestMiddleware } from './shared/context-request.middleware';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [SharedModule],
  controllers: [AppController],
  providers: [AppService],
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

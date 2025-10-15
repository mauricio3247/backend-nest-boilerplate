import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggerService } from './shared/logger/logger.service';
import { ALS_TOKEN } from './shared/constants/symbol';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const als = app.get(ALS_TOKEN);
  app.useLogger(new LoggerService(als));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

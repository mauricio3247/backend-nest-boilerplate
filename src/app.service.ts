import { BadRequestException, Injectable } from '@nestjs/common';
import { LoggerService } from './shared/logger.service';

@Injectable()
export class AppService {

  constructor (
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext('AppService');
  }
  getHello(): string {
    this.logger.log('Hello world logged');
    return 'Hello World!';
  }
}

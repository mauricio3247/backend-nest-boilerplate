import { BadRequestException, Injectable } from '@nestjs/common';
import { LoggerService } from './shared/logger.service';
import { ErrorAppService } from './shared/error/error-app.service';

@Injectable()
export class AppService {

  constructor (
    private readonly logger: LoggerService,
    private readonly errorAppService: ErrorAppService,
  ) {
    this.logger.setContext('AppService');
  }
  getHello() {
    this.logger.log('Hello world logged');
    throw new Error('Hola este es mi error')
    return this.errorAppService.createError('GENERIC_BAD_REQUEST', 'This is a bad request example').getErrorResponse();
  }
}

import { Injectable } from '@nestjs/common';
import { LoggerService } from './shared/logger/logger.service';
import { ErrorAppService } from './shared/error/error-app.service';

@Injectable()
export class AppService {
  constructor(
    private readonly logger: LoggerService,
    private readonly errorService: ErrorAppService,
  ) {
    this.logger.setContext('AppService');
  }

  getHello() {
    this.logger.log('Hello world');
    return { message: 'API is running', version: '1.0.0' };
  }

  throwExampleError(type: string) {
    switch (type) {
      case 'not-found':
        this.errorService.notFound('User');
      case 'unauthorized':
        this.errorService.unauthorized('Invalid credentials');
      case 'server':
        this.errorService.internal('Something went wrong');
      default:
        this.errorService.badRequest('Unknown error type');
    }
  }
}

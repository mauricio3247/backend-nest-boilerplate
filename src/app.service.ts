import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger.service';
import { ErrorAppService } from '@shared/error/error-app.service';
import { ConfigAppService } from '@shared/config/config-app.service';

@Injectable()
export class AppService {
  constructor(
    private readonly logger: LoggerService,
    private readonly errorService: ErrorAppService,
    private readonly configService: ConfigAppService,
  ) {
    this.logger.setContext('AppService');
  }

  async getHello() {
    this.logger.log('Hello world');
    const version = this.configService.get('APP_VERSION');
    const name = this.configService.get('APP_NAME');
    return { message: 'API is running', version, name };
  }

  throwExampleError(type: string) {
    switch (type) {
      case 'not-found':
        this.errorService.notFound('User');
        break;
      case 'unauthorized':
        this.errorService.unauthorized('Invalid credentials');
        break;
      case 'server':
        this.errorService.internal('Something went wrong');
        break;
      default:
        this.errorService.badRequest('Unknown error type');
        break;
    }
  }
}

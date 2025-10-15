import { Global, Module } from '@nestjs/common';
import { ErrorAppService } from './error-app.service';

@Global()
@Module({
  providers: [ErrorAppService],
  exports: [ErrorAppService],
})
export class ErrorModule {}

import { Controller, Get, Param } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from '@shared/auth/public.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  getHello() {
    return this.appService.getHello();
  }

  /**
   * Example endpoint demonstrating error handling
   * Try: GET /example/error/not-found
   *      GET /example/error/unauthorized
   *      GET /example/error/server
   */
  @Get('example/error/:type')
  exampleError(@Param('type') type: string) {
    return this.appService.throwExampleError(type);
  }
}

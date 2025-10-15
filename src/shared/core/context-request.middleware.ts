import { Injectable, NestMiddleware, Inject } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AsyncLocalStorage } from 'node:async_hooks';
import { v4 } from 'uuid';
import { ALS_TOKEN } from '../constants/symbol';

@Injectable()
export class ContextRequestMiddleware implements NestMiddleware {
  constructor(
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string | string[] }>,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = req.headers['x-request-id'] || v4();
    const store = {
      requestId,
    };
    this.als.run(store, () => next());
  }
}

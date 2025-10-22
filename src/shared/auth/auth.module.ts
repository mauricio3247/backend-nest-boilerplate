import { Inject, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthJwtStrategy } from './auth-jwt.strategy';
import { AuthJwtGuard } from './auth-jwt.guard';
import { ConfigAppService } from '@shared/config/config-app.service';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigAppService],
      useFactory: (config: ConfigAppService) => ({
        secret: config.get('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get('JWT_EXPIRES_IN'),
        }
      }),
    }),
  ],
  providers: [
    AuthJwtStrategy,
    AuthJwtGuard,
    {
      provide: APP_GUARD,
      useClass: AuthJwtGuard,
    },
  ],
  exports: [AuthJwtStrategy, AuthJwtGuard],
})
export class AuthModule {}

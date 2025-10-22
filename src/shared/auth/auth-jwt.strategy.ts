import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthJwtPayload } from './auth-jwt-payload';
import { ConfigAppService } from '@shared/config/config-app.service';

interface JwtPayload {
  country: string;
  roles: string[];
  first_name: string;
  last_name: string;
  email: string;
  pharmacy: string;
  userId: string;
  platform: string;
}

@Injectable()
export class AuthJwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigAppService,
  ) {
    const secret = config.get('JWT_SECRET');
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  validate(payload: JwtPayload): AuthJwtPayload {
    return new AuthJwtPayload(
      payload.country,
      payload.roles,
      payload.first_name,
      payload.last_name,
      payload.email,
      payload.pharmacy,
      payload.userId,
      payload.platform,
    );
  }
}

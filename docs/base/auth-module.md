# Auth Module

## 📝 Descripción

El `AuthModule` proporciona un sistema completo de autenticación JWT (JSON Web Token) para la aplicación. Incluye estrategia JWT, guard global para proteger endpoints, decorador `@Public()` para endpoints públicos, y un payload tipado para datos del usuario autenticado.

## 🎯 Propósito

- Proporcionar autenticación JWT lista para usar
- Proteger endpoints automáticamente con guard global
- Facilitar acceso a datos del usuario autenticado
- Permitir endpoints públicos con decorador simple
- Mantener la seguridad centralizada y consistente

## 🔧 Características

- ✅ Autenticación JWT con Passport
- ✅ Guard global automático (todos los endpoints protegidos por defecto)
- ✅ Decorador `@Public()` para endpoints sin autenticación
- ✅ Payload tipado con información del usuario
- ✅ Integración con ConfigAppService para secretos
- ✅ Validación automática de tokens
- ✅ Extracción de usuario desde token
- ✅ Método helper `isShopperUser()` para verificación de roles

## 📦 Ubicación

```
src/shared/auth/
├── auth-jwt-payload.ts    # Clase de payload tipado
├── auth-jwt.guard.ts      # Guard JWT global
├── auth-jwt.strategy.ts   # Estrategia Passport JWT
├── auth.module.ts         # Módulo de autenticación
└── public.decorator.ts    # Decorador @Public()
```

## 🚀 Integración

### 1. Módulo ya Configurado

El `AuthModule` ya está importado en el `SharedModule`:

```typescript
@Global()
@Module({
  imports: [AuthModule], // Ya incluido
  // ...
})
export class SharedModule {}
```

### 2. Guard Global Automático

Todos los endpoints están protegidos por defecto:

```typescript
@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthJwtGuard, // Guard global
    },
  ],
})
export class AuthModule {}
```

## 💻 Uso

### Endpoints Protegidos (Default)

Por defecto, todos los endpoints requieren autenticación:

```typescript
@Controller('users')
export class UserController {
  // ✅ Protegido automáticamente - requiere JWT
  @Get('profile')
  getProfile(@Request() req) {
    return req.user; // AuthJwtPayload
  }

  // ✅ Protegido automáticamente
  @Post()
  createUser(@Body() data: CreateUserDto) {
    return this.userService.create(data);
  }

  // ✅ Protegido automáticamente
  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.userService.delete(id);
  }
}
```

### Endpoints Públicos

Usa el decorador `@Public()` para endpoints sin autenticación:

```typescript
import { Public } from '@shared/auth/public.decorator';

@Controller('auth')
export class AuthController {
  // ✅ Público - NO requiere JWT
  @Public()
  @Post('login')
  login(@Body() credentials: LoginDto) {
    return this.authService.login(credentials);
  }

  // ✅ Público - NO requiere JWT
  @Public()
  @Post('register')
  register(@Body() data: RegisterDto) {
    return this.authService.register(data);
  }

  // ✅ Público - NO requiere JWT
  @Public()
  @Get('health')
  healthCheck() {
    return { status: 'ok' };
  }
}
```

### Acceso al Usuario Autenticado

El payload del JWT está disponible en `req.user`:

```typescript
@Controller('profile')
export class ProfileController {
  @Get()
  getProfile(@Request() req) {
    const user: AuthJwtPayload = req.user;

    return {
      userId: user.userId,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      roles: user.roles,
      country: user.country,
      pharmacy: user.pharmacy,
      platform: user.platform,
    };
  }

  @Put()
  updateProfile(@Request() req, @Body() data: UpdateProfileDto) {
    const userId = req.user.userId;
    return this.profileService.update(userId, data);
  }
}
```

### Verificación de Roles

Usa el método `isShopperUser()` del payload:

```typescript
@Controller('orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly error: ErrorAppService,
  ) {}

  @Get()
  getOrders(@Request() req) {
    const user: AuthJwtPayload = req.user;

    if (user.isShopperUser()) {
      // Usuario regular - solo sus propios pedidos
      return this.orderService.findByUserId(user.userId);
    } else {
      // Admin u otro rol - todos los pedidos
      return this.orderService.findAll();
    }
  }

  @Delete(':id')
  deleteOrder(@Param('id') id: string, @Request() req) {
    const user: AuthJwtPayload = req.user;

    // Verificar permisos
    if (user.isShopperUser()) {
      this.error.forbidden('Only admins can delete orders');
    }

    return this.orderService.delete(id);
  }
}
```

## 🎨 Patrones de Uso

### Patrón 1: Servicio de Autenticación

```typescript
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigAppService } from '@shared/config/config-app.service';
import { ErrorAppService } from '@shared/error/error-app.service';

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
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigAppService,
    private readonly error: ErrorAppService,
  ) {}

  async login(credentials: LoginDto) {
    // Validar credenciales
    const user = await this.validateUser(
      credentials.email,
      credentials.password,
    );

    if (!user) {
      this.error.throw(
        'AUTH_INVALID_CREDENTIALS',
        'Invalid email or password',
      );
    }

    // Generar token
    const payload: JwtPayload = {
      country: user.country,
      roles: user.roles,
      first_name: user.firstName,
      last_name: user.lastName,
      email: user.email,
      pharmacy: user.pharmacy,
      userId: user.id,
      platform: user.platform,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: this.config.get('JWT_EXPIRES_IN'),
    };
  }

  async validateUser(email: string, password: string) {
    // Implementar validación de usuario
    const user = await this.userService.findByEmail(email);

    if (!user) return null;

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) return null;

    return user;
  }

  async register(data: RegisterDto) {
    // Verificar si el usuario ya existe
    const existingUser = await this.userService.findByEmail(data.email);

    if (existingUser) {
      this.error.conflict('User with this email already exists');
    }

    // Crear usuario
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.userService.create({
      ...data,
      password: hashedPassword,
      roles: ['user'], // Rol por defecto
    });

    // Generar token
    return this.login({ email: user.email, password: data.password });
  }
}
```

### Patrón 2: Controlador con Endpoints Mixtos

```typescript
@Controller('posts')
export class PostController {
  constructor(
    private readonly postService: PostService,
    private readonly error: ErrorAppService,
  ) {}

  // Público - listar posts
  @Public()
  @Get()
  findAll() {
    return this.postService.findAll();
  }

  // Público - ver post individual
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postService.findOne(id);
  }

  // Protegido - crear post
  @Post()
  create(@Body() data: CreatePostDto, @Request() req) {
    const userId = req.user.userId;
    return this.postService.create({ ...data, authorId: userId });
  }

  // Protegido - actualizar post
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() data: UpdatePostDto,
    @Request() req,
  ) {
    const user: AuthJwtPayload = req.user;

    // Solo el autor o admin pueden actualizar
    return this.postService.update(id, data, user);
  }

  // Protegido - eliminar post
  @Delete(':id')
  delete(@Param('id') id: string, @Request() req) {
    const user: AuthJwtPayload = req.user;

    if (user.isShopperUser()) {
      this.error.forbidden('Only admins can delete posts');
    }

    return this.postService.delete(id);
  }
}
```

### Patrón 3: Guards Personalizados

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { AuthJwtPayload } from '@shared/auth/auth-jwt-payload';
import { ErrorAppService } from '@shared/error/error-app.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly error: ErrorAppService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: AuthJwtPayload = request.user;

    if (!user) {
      this.error.unauthorized('Authentication required');
    }

    // Verificar si el usuario es admin
    const isAdmin = user.roles.includes('admin');

    if (!isAdmin) {
      this.error.throw(
        'AUTH_INSUFFICIENT_PERMISSIONS',
        'Admin access required',
        { userId: user.userId, roles: user.roles },
      );
    }

    return true;
  }
}

// Uso del guard personalizado
@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  @Get('users')
  getAllUsers() {
    return this.userService.findAll();
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.userService.delete(id);
  }
}
```

### Patrón 4: Decorador Personalizado para Usuario

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthJwtPayload } from '@shared/auth/auth-jwt-payload';

export const CurrentUser = createParamDecorator(
  (data: keyof AuthJwtPayload | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: AuthJwtPayload = request.user;

    return data ? user?.[data] : user;
  },
);

// Uso del decorador
@Controller('profile')
export class ProfileController {
  @Get()
  getProfile(@CurrentUser() user: AuthJwtPayload) {
    return user;
  }

  @Get('email')
  getEmail(@CurrentUser('email') email: string) {
    return { email };
  }

  @Get('user-id')
  getUserId(@CurrentUser('userId') userId: string) {
    return { userId };
  }
}
```

### Patrón 5: Refresh Token

```typescript
@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigAppService,
  ) {}

  async login(user: User) {
    const payload: JwtPayload = {
      country: user.country,
      roles: user.roles,
      first_name: user.firstName,
      last_name: user.lastName,
      email: user.email,
      pharmacy: user.pharmacy,
      userId: user.id,
      platform: user.platform,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(
      { userId: user.id },
      {
        secret: this.config.get('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN'),
      },
    );

    // Guardar refresh token en BD
    await this.tokenService.saveRefreshToken(user.id, refreshToken);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: this.config.get('JWT_EXPIRES_IN'),
    };
  }

  @Public()
  @Post('refresh')
  async refreshToken(@Body('refresh_token') refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.userService.findById(payload.userId);

      if (!user) {
        this.error.unauthorized('Invalid refresh token');
      }

      // Generar nuevo access token
      return this.login(user);
    } catch (error) {
      this.error.throw('AUTH_TOKEN_EXPIRED', 'Refresh token expired');
    }
  }
}
```

## 📋 AuthJwtPayload Structure

```typescript
export class AuthJwtPayload {
  country: string;           // País del usuario
  roles: string[];           // Roles del usuario ['user', 'admin', etc]
  first_name: string;        // Nombre
  last_name: string;         // Apellido
  email: string;             // Email
  pharmacy: string;          // Farmacia asociada
  userId: string;            // ID único del usuario
  platform: string;          // Plataforma de origen

  isShopperUser(): boolean;  // Helper: verifica si tiene rol 'user'
}
```

## ⚙️ Configuración

### Variables de Entorno Requeridas

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=12h

# Optional: Refresh Token
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRES_IN=7d
```

### Configuración del Módulo

```typescript
@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigAppService],
      useFactory: (config: ConfigAppService) => ({
        secret: config.get('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get('JWT_EXPIRES_IN'),
        },
      }),
    }),
  ],
  providers: [AuthJwtStrategy, AuthJwtGuard],
})
export class AuthModule {}
```

## 🧪 Testing

### Mock del Guard

```typescript
describe('UserController', () => {
  let controller: UserController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [UserService],
    })
      .overrideGuard(AuthJwtGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UserController>(UserController);
  });

  it('should return user profile', () => {
    const mockRequest = {
      user: {
        userId: '123',
        email: 'test@example.com',
        roles: ['user'],
      },
    };

    const result = controller.getProfile(mockRequest);
    expect(result.userId).toBe('123');
  });
});
```

### Testing con JWT Real

```typescript
describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      providers: [AuthService],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should generate valid token', async () => {
    const user = {
      id: '123',
      email: 'test@example.com',
      roles: ['user'],
      // ... otros campos
    };

    const result = await service.login(user);

    expect(result.access_token).toBeDefined();

    const decoded = jwtService.verify(result.access_token);
    expect(decoded.userId).toBe(user.id);
    expect(decoded.email).toBe(user.email);
  });
});
```

### E2E Testing

```typescript
describe('Auth (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/login (POST) - should login', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password' })
      .expect(200)
      .then(response => {
        authToken = response.body.access_token;
        expect(authToken).toBeDefined();
      });
  });

  it('/profile (GET) - should fail without token', () => {
    return request(app.getHttpServer())
      .get('/profile')
      .expect(401);
  });

  it('/profile (GET) - should work with token', () => {
    return request(app.getHttpServer())
      .get('/profile')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);
  });
});
```

## 📋 Best Practices

### ✅ DO

1. **Usa el decorador @Public() para endpoints públicos**:
   ```typescript
   @Public()
   @Post('login')
   login(@Body() credentials: LoginDto) {}
   ```

2. **Accede al usuario desde el request**:
   ```typescript
   @Get('profile')
   getProfile(@Request() req) {
     const user: AuthJwtPayload = req.user;
     return user;
   }
   ```

3. **Verifica roles cuando sea necesario**:
   ```typescript
   if (!req.user.roles.includes('admin')) {
     this.error.forbidden('Admin access required');
   }
   ```

4. **Usa guards personalizados para lógica compleja**:
   ```typescript
   @UseGuards(AdminGuard, OwnerGuard)
   @Put(':id')
   update() {}
   ```

### ❌ DON'T

1. **No hardcodees secretos JWT**:
   ```typescript
   // ❌ Mal
   const secret = 'my-secret-key';
   
   // ✅ Bien
   const secret = this.config.get('JWT_SECRET');
   ```

2. **No confíes ciegamente en el payload**:
   ```typescript
   // ❌ Mal - puede ser manipulado
   const isAdmin = req.body.isAdmin;
   
   // ✅ Bien - verificar desde el token validado
   const isAdmin = req.user.roles.includes('admin');
   ```

3. **No expongas información sensible en el payload**:
   ```typescript
   // ❌ Mal
   const payload = {
     userId: user.id,
     password: user.password, // ¡NUNCA!
     creditCard: user.card,   // ¡NUNCA!
   };
   
   // ✅ Bien
   const payload = {
     userId: user.id,
     email: user.email,
     roles: user.roles,
   };
   ```

## 🔒 Seguridad

### Token Storage

El cliente debe almacenar el token de forma segura:

```typescript
// Frontend - Almacenar en localStorage o cookie HttpOnly
localStorage.setItem('access_token', response.access_token);

// Incluir en requests
headers: {
  'Authorization': `Bearer ${localStorage.getItem('access_token')}`
}
```

### Token Expiration

Maneja la expiración del token:

```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = localStorage.getItem('access_token');

    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    return next.handle(req).pipe(
      catchError(error => {
        if (error.status === 401) {
          // Token expirado - renovar o redirigir a login
          this.router.navigate(['/login']);
        }
        return throwError(error);
      }),
    );
  }
}
```

### Rate Limiting

Protege los endpoints de login:

```typescript
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  login(@Body() credentials: LoginDto) {
    // Máximo 5 intentos por minuto
    return this.authService.login(credentials);
  }
}
```

## 🔗 Referencias

- **Servicios relacionados**:
  - [Config Service](./config-service.md) - Configuración JWT
  - [Error Service](./error-service.md) - Errores de autenticación

- **Dependencias externas**:
  - [@nestjs/jwt](https://docs.nestjs.com/security/authentication#jwt-token)
  - [@nestjs/passport](https://docs.nestjs.com/security/authentication)
  - [passport-jwt](http://www.passportjs.org/packages/passport-jwt/)

## 📚 Recursos Adicionales

- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [JWT.io](https://jwt.io/)
- [Passport.js](http://www.passportjs.org/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

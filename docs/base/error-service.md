# Error Service

## 📝 Descripción

El `ErrorAppService` y `ErrorApp` proporcionan un sistema estandarizado de manejo de errores con códigos de error predefinidos, mapeo automático a códigos HTTP, y soporte para contexto adicional. Este servicio garantiza que todos los errores de la aplicación sean consistentes y fáciles de rastrear.

## 🎯 Propósito

- Estandarizar el manejo de errores en toda la aplicación
- Proporcionar códigos de error consistentes y descriptivos
- Mapear automáticamente errores a códigos de estado HTTP
- Facilitar debugging con contexto adicional y stack traces
- Integrar con el sistema de logging para rastreo completo

## 🔧 Características

- ✅ Códigos de error predefinidos y tipados
- ✅ Mapeo automático a HTTP status codes
- ✅ Context adicional para debugging
- ✅ Stack trace preservation
- ✅ Causa de error (cause chain)
- ✅ Timestamp automático
- ✅ Métodos helper para errores comunes
- ✅ Integración con Exception Filter global

## 📦 Ubicación

```
src/shared/error/
├── error-app.service.ts  # Servicio para lanzar errores
├── error-app.ts          # Clase de error personalizada
├── error-codes.ts        # Códigos de error predefinidos
└── error.module.ts       # Módulo de error
```

## 🚀 Integración

### 1. Inyección de Dependencia

El servicio está disponible globalmente a través del `SharedModule`:

```typescript
import { Injectable } from '@nestjs/common';
import { ErrorAppService } from '@shared/error/error-app.service';

@Injectable()
export class UserService {
  constructor(private readonly error: ErrorAppService) {}

  async findUser(id: string) {
    const user = await this.userRepository.findOne(id);
    
    if (!user) {
      this.error.notFound('User'); // Lanza NotFoundException
    }
    
    return user;
  }
}
```

### 2. Configuración del Módulo

El servicio está configurado como global en `ErrorModule`:

```typescript
@Global()
@Module({
  providers: [ErrorAppService],
  exports: [ErrorAppService],
})
export class ErrorModule {}
```

## 💻 Uso

### Métodos Helper

#### notFound()
Para recursos no encontrados (404):

```typescript
async getUser(id: string) {
  const user = await this.userRepository.findOne(id);
  
  if (!user) {
    this.error.notFound('User', { userId: id });
    // Lanza: RESOURCE_NOT_FOUND - 404
  }
  
  return user;
}
```

#### badRequest()
Para peticiones inválidas (400):

```typescript
async createUser(data: CreateUserDto) {
  if (!data.email || !data.password) {
    this.error.badRequest('Email and password are required', {
      provided: Object.keys(data),
    });
    // Lanza: GENERIC_BAD_REQUEST - 400
  }
  
  return this.userRepository.save(data);
}
```

#### unauthorized()
Para autenticación fallida (401):

```typescript
async login(credentials: LoginDto) {
  const user = await this.validateCredentials(credentials);
  
  if (!user) {
    this.error.unauthorized('Invalid credentials', {
      email: credentials.email,
    });
    // Lanza: GENERIC_UNAUTHORIZED - 401
  }
  
  return this.generateToken(user);
}
```

#### forbidden()
Para acceso denegado (403):

```typescript
async deleteUser(userId: string, requestUser: User) {
  if (userId !== requestUser.id && !requestUser.isAdmin()) {
    this.error.forbidden('You can only delete your own account', {
      requestUserId: requestUser.id,
      targetUserId: userId,
    });
    // Lanza: GENERIC_FORBIDDEN - 403
  }
  
  await this.userRepository.delete(userId);
}
```

#### conflict()
Para conflictos (409):

```typescript
async createUser(data: CreateUserDto) {
  const existingUser = await this.userRepository.findByEmail(data.email);
  
  if (existingUser) {
    this.error.conflict('User with this email already exists', {
      email: data.email,
    });
    // Lanza: GENERIC_CONFLICT - 409
  }
  
  return this.userRepository.save(data);
}
```

#### internal()
Para errores internos del servidor (500):

```typescript
async processPayment(orderId: string) {
  try {
    return await this.paymentGateway.process(orderId);
  } catch (error) {
    this.error.internal(
      'Payment processing failed',
      { orderId },
      error, // Causa original
    );
    // Lanza: GENERIC_INTERNAL_SERVER - 500
  }
}
```

### Método Genérico throw()

Para usar códigos de error específicos:

```typescript
async validateToken(token: string) {
  try {
    return jwt.verify(token, this.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      this.error.throw(
        'AUTH_TOKEN_EXPIRED',
        'Your session has expired',
        { token: token.substring(0, 10) + '...' },
        error,
      );
    }
    
    this.error.throw(
      'AUTH_INVALID_CREDENTIALS',
      'Invalid token',
      {},
      error,
    );
  }
}
```

## 📋 Códigos de Error Disponibles

### Genéricos

| Código | HTTP Status | Uso |
|--------|-------------|-----|
| `GENERIC_INTERNAL_SERVER` | 500 | Errores internos del servidor |
| `GENERIC_BAD_REQUEST` | 400 | Peticiones mal formadas |
| `GENERIC_UNAUTHORIZED` | 401 | Autenticación fallida |
| `GENERIC_FORBIDDEN` | 403 | Acceso denegado |
| `GENERIC_CONFLICT` | 409 | Conflictos de estado |

### Recursos

| Código | HTTP Status | Uso |
|--------|-------------|-----|
| `RESOURCE_NOT_FOUND` | 404 | Recurso no encontrado |
| `RESOURCE_ALREADY_EXISTS` | 409 | Recurso ya existe |

### Autenticación

| Código | HTTP Status | Uso |
|--------|-------------|-----|
| `AUTH_INVALID_CREDENTIALS` | 401 | Credenciales inválidas |
| `AUTH_TOKEN_EXPIRED` | 401 | Token expirado |
| `AUTH_INSUFFICIENT_PERMISSIONS` | 403 | Permisos insuficientes |

### Validación

| Código | HTTP Status | Uso |
|--------|-------------|-----|
| `VALIDATION_FAILED` | 422 | Validación de datos fallida |

### Base de Datos

| Código | HTTP Status | Uso |
|--------|-------------|-----|
| `DATABASE_ERROR` | 500 | Error de base de datos |

### Servicios Externos

| Código | HTTP Status | Uso |
|--------|-------------|-----|
| `EXTERNAL_SERVICE_ERROR` | 502 | Error en servicio externo |

## 🎨 Patrones de Uso

### Patrón 1: Validación de Entrada

```typescript
@Injectable()
export class OrderService {
  constructor(private readonly error: ErrorAppService) {}

  async createOrder(data: CreateOrderDto) {
    // Validar datos de entrada
    if (!data.items || data.items.length === 0) {
      this.error.badRequest('Order must contain at least one item', {
        provided: data,
      });
    }

    // Validar cantidad
    if (data.items.some(item => item.quantity <= 0)) {
      this.error.throw(
        'VALIDATION_FAILED',
        'All items must have positive quantity',
        { items: data.items },
      );
    }

    return this.orderRepository.save(data);
  }
}
```

### Patrón 2: Manejo de Errores de Base de Datos

```typescript
@Injectable()
export class UserRepository {
  constructor(
    private readonly error: ErrorAppService,
    private readonly logger: LoggerService,
  ) {}

  async save(user: User) {
    try {
      return await this.repository.save(user);
    } catch (error) {
      this.logger.error(error, { operation: 'save', user });

      if (error.code === '23505') { // Unique violation
        this.error.conflict('User with this email already exists', {
          email: user.email,
        });
      }

      this.error.throw(
        'DATABASE_ERROR',
        'Failed to save user',
        { userId: user.id },
        error,
      );
    }
  }
}
```

### Patrón 3: Autorización

```typescript
@Injectable()
export class PostService {
  constructor(
    private readonly error: ErrorAppService,
    private readonly logger: LoggerService,
  ) {}

  async updatePost(postId: string, data: UpdatePostDto, user: User) {
    const post = await this.postRepository.findOne(postId);

    if (!post) {
      this.error.notFound('Post', { postId });
    }

    // Verificar permisos
    if (post.authorId !== user.id && !user.isAdmin()) {
      this.logger.warn('Unauthorized post update attempt', {
        postId,
        userId: user.id,
        authorId: post.authorId,
      });

      this.error.throw(
        'AUTH_INSUFFICIENT_PERMISSIONS',
        'You can only edit your own posts',
        {
          postId,
          userId: user.id,
          requiredRole: 'author or admin',
        },
      );
    }

    return this.postRepository.update(postId, data);
  }
}
```

### Patrón 4: Integración con Servicios Externos

```typescript
@Injectable()
export class PaymentService {
  constructor(
    private readonly error: ErrorAppService,
    private readonly logger: LoggerService,
    private readonly http: HttpConnectorService,
  ) {}

  async processPayment(orderId: string, amount: number) {
    try {
      const result = await this.http.post(
        '/payments',
        { orderId, amount },
      );

      return result;
    } catch (error) {
      this.logger.error(error, {
        service: 'payment-gateway',
        orderId,
        amount,
      });

      // El HttpConnectorService ya lanza EXTERNAL_SERVICE_ERROR
      // pero podemos re-lanzar con más contexto
      this.error.throw(
        'EXTERNAL_SERVICE_ERROR',
        'Payment gateway is unavailable',
        {
          orderId,
          amount,
          gateway: 'stripe',
        },
        error,
      );
    }
  }
}
```

### Patrón 5: Validación de Negocio

```typescript
@Injectable()
export class SubscriptionService {
  constructor(private readonly error: ErrorAppService) {}

  async cancelSubscription(userId: string, subscriptionId: string) {
    const subscription = await this.getSubscription(subscriptionId);

    // Validar propiedad
    if (subscription.userId !== userId) {
      this.error.forbidden('You can only cancel your own subscriptions', {
        userId,
        subscriptionUserId: subscription.userId,
      });
    }

    // Validar estado
    if (subscription.status === 'cancelled') {
      this.error.conflict('Subscription is already cancelled', {
        subscriptionId,
        status: subscription.status,
      });
    }

    // Validar reglas de negocio
    if (subscription.hasActiveContract()) {
      this.error.throw(
        'VALIDATION_FAILED',
        'Cannot cancel subscription with active contract',
        {
          subscriptionId,
          contractEndDate: subscription.contractEndDate,
        },
      );
    }

    return this.subscriptionRepository.cancel(subscriptionId);
  }
}
```

## ➕ Agregar Nuevos Códigos de Error

### 1. Definir el Código

Edita `error-codes.ts`:

```typescript
export const ERROR_CODES = {
  // ... códigos existentes

  // Payment
  PAYMENT_FAILED: [HttpStatus.PAYMENT_REQUIRED, 'PAYMENT_FAILED'] as const,
  PAYMENT_INSUFFICIENT_FUNDS: [
    HttpStatus.PAYMENT_REQUIRED,
    'INSUFFICIENT_FUNDS',
  ] as const,

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: [
    HttpStatus.TOO_MANY_REQUESTS,
    'RATE_LIMIT_EXCEEDED',
  ] as const,

  // Custom Business Errors
  SUBSCRIPTION_EXPIRED: [HttpStatus.FORBIDDEN, 'SUBSCRIPTION_EXPIRED'] as const,
  FEATURE_NOT_AVAILABLE: [
    HttpStatus.FORBIDDEN,
    'FEATURE_NOT_AVAILABLE',
  ] as const,
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
```

### 2. Usar el Nuevo Código

```typescript
async processPayment(amount: number, account: Account) {
  if (account.balance < amount) {
    this.error.throw(
      'PAYMENT_INSUFFICIENT_FUNDS',
      'Insufficient funds in account',
      {
        required: amount,
        available: account.balance,
        accountId: account.id,
      },
    );
  }

  // Procesar pago...
}
```

### 3. (Opcional) Agregar Método Helper

Edita `error-app.service.ts`:

```typescript
@Injectable()
export class ErrorAppService {
  // ... métodos existentes

  insufficientFunds(
    required: number,
    available: number,
    context?: ErrorContext,
  ): never {
    throw new ErrorApp(
      'PAYMENT_INSUFFICIENT_FUNDS',
      `Insufficient funds: required ${required}, available ${available}`,
      { required, available, ...context },
    );
  }

  rateLimitExceeded(
    limit: number,
    windowSeconds: number,
    context?: ErrorContext,
  ): never {
    throw new ErrorApp(
      'RATE_LIMIT_EXCEEDED',
      `Rate limit exceeded: ${limit} requests per ${windowSeconds}s`,
      { limit, windowSeconds, ...context },
    );
  }
}
```

## 🔍 Estructura del Error

### Clase ErrorApp

```typescript
export class ErrorApp extends Error {
  readonly errorCode: ErrorCode;      // Código de error interno
  readonly httpStatus: HttpStatus;    // Status HTTP
  readonly code: string;              // Código legible
  readonly timestamp: Date;           // Timestamp del error
  readonly context?: ErrorContext;    // Contexto adicional
  readonly cause?: Error;             // Error original (si existe)
}
```

### Ejemplo de Error Completo

```typescript
{
  name: 'ErrorApp',
  errorCode: 'RESOURCE_NOT_FOUND',
  httpStatus: 404,
  code: 'RESOURCE_NOT_FOUND',
  message: 'User not found',
  timestamp: '2025-10-23T10:30:45.123Z',
  context: {
    userId: 'abc123',
    operation: 'getUser',
  },
  stack: 'Error: User not found\n    at UserService.findUser...',
}
```

## 🎯 Integración con Exception Filter

El `HttpExceptionFilter` captura todos los errores y los formatea:

```typescript
// Request
GET /users/invalid-id

// Response (automática)
{
  "statusCode": 404,
  "code": "RESOURCE_NOT_FOUND",
  "message": "User not found",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users/invalid-id",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

## 🧪 Testing

### Mock del ErrorAppService

```typescript
describe('UserService', () => {
  let service: UserService;
  let error: ErrorAppService;

  beforeEach(async () => {
    const mockError = {
      notFound: jest.fn(() => {
        throw new ErrorApp('RESOURCE_NOT_FOUND', 'User not found');
      }),
      badRequest: jest.fn(() => {
        throw new ErrorApp('GENERIC_BAD_REQUEST', 'Bad request');
      }),
      throw: jest.fn((code, message) => {
        throw new ErrorApp(code, message);
      }),
    };

    const module = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: ErrorAppService,
          useValue: mockError,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    error = module.get<ErrorAppService>(ErrorAppService);
  });

  it('should throw error when user not found', async () => {
    jest.spyOn(service['userRepository'], 'findOne').mockResolvedValue(null);

    await expect(service.getUser('invalid-id')).rejects.toThrow(ErrorApp);
    expect(error.notFound).toHaveBeenCalledWith(
      'User',
      expect.objectContaining({ userId: 'invalid-id' }),
    );
  });
});
```

### Testing de Códigos de Error

```typescript
describe('ErrorApp', () => {
  it('should map error code to HTTP status', () => {
    const error = new ErrorApp('RESOURCE_NOT_FOUND', 'Not found');

    expect(error.httpStatus).toBe(404);
    expect(error.code).toBe('RESOURCE_NOT_FOUND');
  });

  it('should preserve stack trace', () => {
    const cause = new Error('Original error');
    const error = new ErrorApp(
      'DATABASE_ERROR',
      'DB failed',
      {},
      cause,
    );

    expect(error.cause).toBe(cause);
    expect(error.stack).toContain('Original error');
  });

  it('should include context', () => {
    const error = new ErrorApp(
      'VALIDATION_FAILED',
      'Invalid data',
      { field: 'email', value: 'invalid' },
    );

    expect(error.context).toEqual({
      field: 'email',
      value: 'invalid',
    });
  });
});
```

## 📋 Best Practices

### ✅ DO

1. **Usa códigos de error específicos**:
   ```typescript
   // ✅ Bien
   this.error.throw('AUTH_TOKEN_EXPIRED', 'Token expired');
   
   // ❌ Evitar
   throw new Error('Token expired');
   ```

2. **Incluye contexto relevante**:
   ```typescript
   this.error.notFound('User', {
     userId: id,
     operation: 'updateProfile',
     timestamp: new Date(),
   });
   ```

3. **Preserva la causa original**:
   ```typescript
   try {
     await this.database.query();
   } catch (error) {
     this.error.internal('Database query failed', { query }, error);
   }
   ```

4. **Usa métodos helper para errores comunes**:
   ```typescript
   // ✅ Más limpio
   this.error.notFound('User');
   
   // ❌ Más verbose
   this.error.throw('RESOURCE_NOT_FOUND', 'User not found');
   ```

### ❌ DON'T

1. **No expongas información sensible**:
   ```typescript
   // ❌ Mal
   this.error.internal('DB failed', {
     password: user.password,
     apiKey: config.apiKey,
   });
   
   // ✅ Bien
   this.error.internal('DB failed', {
     userId: user.id,
     operation: 'updateUser',
   });
   ```

2. **No uses errores genéricos para todo**:
   ```typescript
   // ❌ Mal
   this.error.internal('Something went wrong');
   
   // ✅ Bien
   this.error.throw('VALIDATION_FAILED', 'Email is required');
   ```

3. **No ignores errores**:
   ```typescript
   // ❌ Mal
   try {
     await this.process();
   } catch (error) {
     // Ignorado
   }
   
   // ✅ Bien
   try {
     await this.process();
   } catch (error) {
     this.logger.error(error);
     this.error.internal('Processing failed', {}, error);
   }
   ```

## 🔗 Referencias

- **Servicios relacionados**:
  - [Logger Service](./logger-service.md) - Logs de errores
  - [HTTP Connector](./http-connector-service.md) - Usa errores para HTTP
  - [Core Components](./core-components.md) - Exception Filter

- **Dependencias externas**:
  - NestJS Exception Filters
  - HTTP Status Codes

## 📚 Recursos Adicionales

- [NestJS Exception Filters](https://docs.nestjs.com/exception-filters)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [Error Handling Best Practices](https://www.joyent.com/node-js/production/design/errors)

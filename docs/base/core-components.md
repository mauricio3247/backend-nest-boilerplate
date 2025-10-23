# Core Components

## 📝 Descripción

Los componentes core incluyen middleware y filtros fundamentales que proporcionan funcionalidad base para toda la aplicación: tracking de requests con AsyncLocalStorage, y manejo global de excepciones con respuestas estandarizadas.

## 🎯 Propósito

- Rastrear requests a través de toda la aplicación usando Request IDs
- Mantener contexto de request entre servicios usando AsyncLocalStorage
- Manejar todas las excepciones de forma consistente
- Proporcionar respuestas de error estandarizadas
- Integrar logging automático de errores

## 🔧 Componentes

### 1. ContextRequestMiddleware
Middleware que genera y almacena Request IDs usando AsyncLocalStorage.

### 2. HttpExceptionFilter
Filtro global que captura todas las excepciones y las transforma en respuestas HTTP consistentes.

### 3. AsyncLocalStorage (ALS_TOKEN)
Sistema de almacenamiento de contexto asíncrono para compartir datos entre servicios sin pasar parámetros.

## 📦 Ubicación

```
src/shared/core/
├── context-request.middleware.ts  # Middleware de request tracking
└── http.exception-filter.ts       # Filtro de excepciones global

src/shared/constants/
└── symbol.ts                       # Token de AsyncLocalStorage
```

## 🚀 Integración

### 1. Configuración del Middleware

El middleware debe ser configurado en el módulo principal:

```typescript
import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ContextRequestMiddleware } from '@shared/core/context-request.middleware';

@Module({
  imports: [SharedModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ContextRequestMiddleware)
      .forRoutes('*'); // Aplicar a todas las rutas
  }
}
```

### 2. Configuración del Exception Filter

El filtro debe ser configurado en el bootstrap de la aplicación:

```typescript
import { NestFactory } from '@nestjs/core';
import { HttpExceptionFilter } from '@shared/core/http.exception-filter';
import { LoggerService } from '@shared/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Obtener dependencias
  const httpAdapterHost = app.get(HttpAdapterHost);
  const logger = app.get(LoggerService);
  const als = app.get(ALS_TOKEN);

  // Configurar filtro global
  app.useGlobalFilters(
    new HttpExceptionFilter(httpAdapterHost, logger, als),
  );

  await app.listen(3000);
}
bootstrap();
```

## 💻 Context Request Middleware

### Propósito

Genera o extrae Request IDs y los almacena en AsyncLocalStorage para que estén disponibles en toda la aplicación.

### Funcionamiento

```typescript
@Injectable()
export class ContextRequestMiddleware implements NestMiddleware {
  constructor(
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string | string[] }>,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Obtener request ID del header o generar uno nuevo
    const requestId = req.headers['x-request-id'] || v4();
    
    const store = { requestId };
    
    // Ejecutar todo el request dentro del contexto de ALS
    this.als.run(store, () => next());
  }
}
```

### Request ID Flow

```
1. Request llega → Middleware intercepta
2. Extrae 'x-request-id' del header o genera UUID
3. Almacena en AsyncLocalStorage
4. Procesa request
5. Logger accede al requestId automáticamente
6. Exception filter incluye requestId en respuesta de error
```

### Uso con Cliente HTTP

El cliente puede enviar su propio Request ID:

```typescript
// Frontend
fetch('/api/users', {
  headers: {
    'X-Request-ID': 'custom-request-id-123',
  },
});

// El backend usará 'custom-request-id-123'
// en lugar de generar uno nuevo
```

### Trazabilidad Entre Servicios

```typescript
@Injectable()
export class UserService {
  constructor(
    private readonly http: HttpConnectorService,
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string }>,
  ) {}

  async getUserFromExternalApi(id: string) {
    const requestId = this.als.getStore()?.requestId;

    // Propagar el request ID al servicio externo
    return this.http.get(`/users/${id}`, {
      headers: {
        'X-Request-ID': requestId,
      },
    });
  }
}
```

## 🚨 Http Exception Filter

### Propósito

Captura todas las excepciones (ErrorApp, HttpException, o errores genéricos) y las transforma en respuestas HTTP consistentes con logging automático.

### Tipos de Errores Manejados

#### 1. ErrorApp (Custom Errors)

```typescript
// Servicio lanza ErrorApp
this.error.notFound('User', { userId: '123' });

// Filter captura y responde
{
  "statusCode": 404,
  "code": "RESOURCE_NOT_FOUND",
  "message": "User not found",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users/123",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}

// Y loguea con contexto completo
{
  "level": "error",
  "message": "ErrorApp: User not found",
  "errorCode": "RESOURCE_NOT_FOUND",
  "code": "RESOURCE_NOT_FOUND",
  "httpStatus": 404,
  "context": { "userId": "123" },
  "path": "/users/123",
  "method": "GET",
  "requestId": "a1b2c3d4...",
  "stack": "Error: User not found\n    at..."
}
```

#### 2. HttpException (NestJS Built-in)

```typescript
// Controller lanza HttpException
throw new NotFoundException('User not found');

// Filter captura y responde
{
  "statusCode": 404,
  "code": "NOT_FOUND",
  "message": "User not found",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users/123",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}

// Y loguea como warning (menos severo que ErrorApp)
{
  "level": "warn",
  "message": "HttpException: User not found",
  "statusCode": 404,
  "path": "/users/123",
  "method": "GET",
  "requestId": "a1b2c3d4..."
}
```

#### 3. Errores No Controlados

```typescript
// Error inesperado
throw new Error('Unexpected database error');

// Filter captura y responde (500)
{
  "statusCode": 500,
  "code": "INTERNAL_SERVER_ERROR",
  "message": "Internal Server Error",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}

// Y loguea como error crítico
{
  "level": "error",
  "message": "Unhandled Exception",
  "error": "Unexpected database error",
  "path": "/users",
  "method": "POST",
  "requestId": "a1b2c3d4...",
  "stack": "Error: Unexpected database error\n    at..."
}
```

### Estructura de Respuesta

Todas las respuestas de error siguen este formato:

```typescript
interface ErrorResponse {
  statusCode: number;        // HTTP status code
  code: string;              // Código de error legible
  message: string;           // Mensaje descriptivo
  timestamp: string;         // ISO timestamp
  path: string;              // Ruta del request
  requestId: string;         // Request ID para tracking
}
```

## 🎨 Patrones de Uso

### Patrón 1: Request Tracking Completo

```typescript
@Injectable()
export class OrderService {
  constructor(
    private readonly logger: LoggerService,
    private readonly emailService: EmailService,
    private readonly paymentService: PaymentService,
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string }>,
  ) {
    this.logger.setContext(OrderService.name);
  }

  async createOrder(data: CreateOrderDto) {
    const requestId = this.als.getStore()?.requestId;
    
    // Log inicial incluye requestId automáticamente
    this.logger.log('Creating order', { orderId: data.id });

    // Procesar pago - logs incluirán mismo requestId
    await this.paymentService.process(data.payment);

    // Enviar email - logs incluirán mismo requestId
    await this.emailService.sendOrderConfirmation(data.userEmail);

    // Todos los logs de estos servicios comparten el mismo requestId
    // Facilitando el tracking de todo el flujo
    
    this.logger.log('Order created successfully', { orderId: data.id });
    
    return { orderId: data.id, requestId };
  }
}
```

### Patrón 2: Propagación de Request ID a Servicios Externos

```typescript
@Injectable()
export class NotificationService {
  constructor(
    private readonly http: HttpConnectorService,
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<{ requestId: string }>,
  ) {}

  async sendNotification(userId: string, message: string) {
    const requestId = this.als.getStore()?.requestId;

    // Propagar requestId a servicio externo
    return this.http.post(
      '/notifications',
      { userId, message },
      {
        headers: {
          'X-Request-ID': requestId,
          'X-Correlation-ID': requestId, // Algunos servicios usan este header
        },
      },
    );
  }
}
```

### Patrón 3: Error Handling con Context

```typescript
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly error: ErrorAppService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(UserController.name);
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    this.logger.log('Fetching user', { userId: id });

    const user = await this.userService.findOne(id);

    if (!user) {
      // ErrorApp será capturado por HttpExceptionFilter
      // que incluirá requestId en la respuesta
      this.error.notFound('User', { userId: id });
    }

    this.logger.log('User fetched successfully', { userId: id });
    return user;
  }

  @Post()
  async createUser(@Body() data: CreateUserDto) {
    try {
      return await this.userService.create(data);
    } catch (error) {
      // Error será capturado por HttpExceptionFilter
      // que lo transformará en respuesta consistente
      if (error.code === '23505') {
        this.error.conflict('User already exists', { email: data.email });
      }
      throw error;
    }
  }
}
```

### Patrón 4: Custom Exception Filter

Para casos especiales, puedes crear filtros adicionales:

```typescript
import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { ValidationError } from 'class-validator';

@Catch(ValidationError)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: ValidationError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    response.status(422).json({
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      errors: this.formatValidationErrors(exception),
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private formatValidationErrors(error: ValidationError) {
    // Formatear errores de validación
    return Object.keys(error.constraints).map(key => ({
      field: error.property,
      message: error.constraints[key],
    }));
  }
}

// Usar junto con el filtro global
app.useGlobalFilters(
  new HttpExceptionFilter(httpAdapterHost, logger, als),
  new ValidationExceptionFilter(), // Filtro adicional
);
```

### Patrón 5: Request Metadata

Extender el store de AsyncLocalStorage con más datos:

```typescript
// Extender el tipo del store
interface RequestStore {
  requestId: string;
  userId?: string;
  startTime: number;
  metadata?: Record<string, any>;
}

// Middleware mejorado
@Injectable()
export class EnhancedContextMiddleware implements NestMiddleware {
  constructor(
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<RequestStore>,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = req.headers['x-request-id'] || v4();
    
    const store: RequestStore = {
      requestId,
      startTime: Date.now(),
      metadata: {
        userAgent: req.headers['user-agent'],
        ip: req.ip,
      },
    };

    this.als.run(store, () => {
      res.on('finish', () => {
        const duration = Date.now() - store.startTime;
        console.log(`Request completed in ${duration}ms`);
      });
      
      next();
    });
  }
}

// Acceder a metadata en servicios
@Injectable()
export class AuditService {
  constructor(
    @Inject(ALS_TOKEN)
    private readonly als: AsyncLocalStorage<RequestStore>,
  ) {}

  logAction(action: string) {
    const store = this.als.getStore();
    
    return {
      action,
      requestId: store?.requestId,
      duration: Date.now() - (store?.startTime || 0),
      metadata: store?.metadata,
    };
  }
}
```

## 📊 Response Examples

### Éxito (200)

```json
{
  "id": "123",
  "name": "John Doe",
  "email": "john@example.com"
}
```

### Error de Validación (400)

```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": "Email is required",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### No Autorizado (401)

```json
{
  "statusCode": 401,
  "code": "UNAUTHORIZED",
  "message": "Invalid credentials",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/auth/login",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Recurso No Encontrado (404)

```json
{
  "statusCode": 404,
  "code": "RESOURCE_NOT_FOUND",
  "message": "User not found",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users/invalid-id",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Error Interno (500)

```json
{
  "statusCode": 500,
  "code": "INTERNAL_SERVER_ERROR",
  "message": "Internal Server Error",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "path": "/users",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

## 🧪 Testing

### Testing del Middleware

```typescript
describe('ContextRequestMiddleware', () => {
  let middleware: ContextRequestMiddleware;
  let als: AsyncLocalStorage<{ requestId: string }>;

  beforeEach(() => {
    als = new AsyncLocalStorage();
    middleware = new ContextRequestMiddleware(als);
  });

  it('should generate request ID if not provided', (done) => {
    const req = { headers: {} } as Request;
    const res = {} as Response;
    const next = jest.fn(() => {
      const store = als.getStore();
      expect(store?.requestId).toBeDefined();
      expect(typeof store?.requestId).toBe('string');
      done();
    });

    middleware.use(req, res, next);
  });

  it('should use provided request ID', (done) => {
    const customId = 'custom-request-id';
    const req = { headers: { 'x-request-id': customId } } as Request;
    const res = {} as Response;
    const next = jest.fn(() => {
      const store = als.getStore();
      expect(store?.requestId).toBe(customId);
      done();
    });

    middleware.use(req, res, next);
  });
});
```

### Testing del Exception Filter

```typescript
describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let httpAdapterHost: HttpAdapterHost;
  let logger: LoggerService;
  let als: AsyncLocalStorage<{ requestId: string }>;

  beforeEach(() => {
    httpAdapterHost = {
      httpAdapter: {
        getRequestUrl: jest.fn(() => '/test'),
        reply: jest.fn(),
      },
    } as any;

    logger = {
      error: jest.fn(),
      warn: jest.fn(),
      setContext: jest.fn(),
    } as any;

    als = new AsyncLocalStorage();
    
    filter = new HttpExceptionFilter(httpAdapterHost, logger, als);
  });

  it('should handle ErrorApp', () => {
    const error = new ErrorApp('RESOURCE_NOT_FOUND', 'User not found');
    const host = createMockArgumentsHost();

    als.run({ requestId: 'test-request-id' }, () => {
      filter.catch(error, host);
    });

    expect(logger.error).toHaveBeenCalled();
    expect(httpAdapterHost.httpAdapter.reply).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        statusCode: 404,
        code: 'RESOURCE_NOT_FOUND',
        requestId: 'test-request-id',
      }),
      404,
    );
  });

  it('should handle HttpException', () => {
    const error = new NotFoundException('Not found');
    const host = createMockArgumentsHost();

    filter.catch(error, host);

    expect(logger.warn).toHaveBeenCalled();
  });

  it('should handle generic errors', () => {
    const error = new Error('Unexpected error');
    const host = createMockArgumentsHost();

    filter.catch(error, host);

    expect(logger.error).toHaveBeenCalled();
    expect(httpAdapterHost.httpAdapter.reply).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        statusCode: 500,
        code: 'INTERNAL_SERVER_ERROR',
      }),
      500,
    );
  });
});
```

## 📋 Best Practices

### ✅ DO

1. **Siempre configura el middleware globalmente**:
   ```typescript
   consumer.apply(ContextRequestMiddleware).forRoutes('*');
   ```

2. **Usa el requestId en logs importantes**:
   ```typescript
   const requestId = this.als.getStore()?.requestId;
   this.logger.log('Important operation', { requestId, data });
   ```

3. **Propaga requestId a servicios externos**:
   ```typescript
   headers: {
     'X-Request-ID': this.als.getStore()?.requestId,
   }
   ```

4. **Deja que el filter maneje los errores**:
   ```typescript
   // El filter se encargará automáticamente
   this.error.notFound('User');
   ```

### ❌ DON'T

1. **No captures errores sin re-lanzarlos**:
   ```typescript
   // ❌ Mal - el filter no puede manejar el error
   try {
     await this.service.doSomething();
   } catch (error) {
     console.log(error); // ¡Error perdido!
   }
   
   // ✅ Bien
   try {
     await this.service.doSomething();
   } catch (error) {
     this.logger.error(error);
     throw error; // Re-lanzar para que el filter lo maneje
   }
   ```

2. **No modifiques el requestId manualmente**:
   ```typescript
   // ❌ Mal
   this.als.getStore().requestId = 'new-id';
   
   // ✅ Bien - déjalo como lo establece el middleware
   const requestId = this.als.getStore()?.requestId;
   ```

3. **No envíes respuestas de error manualmente**:
   ```typescript
   // ❌ Mal
   res.status(404).json({ error: 'Not found' });
   
   // ✅ Bien - usa el error service
   this.error.notFound('Resource');
   ```

## 🔗 Referencias

- **Servicios relacionados**:
  - [Logger Service](./logger-service.md) - Usa ALS para requestId
  - [Error Service](./error-service.md) - Errores capturados por filter

- **Dependencias externas**:
  - [AsyncLocalStorage](https://nodejs.org/api/async_context.html)
  - [NestJS Exception Filters](https://docs.nestjs.com/exception-filters)
  - [NestJS Middleware](https://docs.nestjs.com/middleware)

## 📚 Recursos Adicionales

- [AsyncLocalStorage Documentation](https://nodejs.org/api/async_context.html#class-asynclocalstorage)
- [NestJS Exception Filters](https://docs.nestjs.com/exception-filters)
- [Request Tracing Best Practices](https://www.datadoghq.com/knowledge-center/distributed-tracing/)

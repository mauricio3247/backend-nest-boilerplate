# Logger Service

## 📝 Descripción

El `LoggerService` es un sistema de logging centralizado que extiende `ConsoleLogger` de NestJS y proporciona funcionalidades avanzadas como tracking automático de request IDs, formato JSON estructurado y manejo consistente de logs en toda la aplicación.

## 🎯 Propósito

- Proporcionar logging consistente y estructurado en toda la aplicación
- Rastrear requests a través de múltiples servicios usando Request ID
- Facilitar debugging y monitoreo en producción
- Mantener un formato estandarizado para análisis de logs

## 🔧 Características

- ✅ Request ID automático usando AsyncLocalStorage
- ✅ Formato JSON estructurado
- ✅ Múltiples niveles de log (log, error, warn, debug, verbose)
- ✅ Context tracking por servicio
- ✅ Scope TRANSIENT para contextos independientes
- ✅ Stack trace en errores

## 📦 Ubicación

```
src/shared/logger/
└── logger.service.ts
```

## 🚀 Integración

### 1. Inyección de Dependencia

El servicio está disponible globalmente a través del `SharedModule`:

```typescript
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger.service';

@Injectable()
export class UserService {
  constructor(private readonly logger: LoggerService) {
    // Establecer el contexto (nombre del servicio)
    this.logger.setContext(UserService.name);
  }

  createUser(data: CreateUserDto) {
    this.logger.log('Creating new user', { email: data.email });
    // ... lógica de negocio
  }
}
```

### 2. Configuración del Módulo

El servicio ya está configurado en el `SharedModule`:

```typescript
@Global()
@Module({
  providers: [
    {
      provide: ALS_TOKEN,
      useValue: new AsyncLocalStorage<{ requestId: string | string[] }>(),
    },
    LoggerService,
  ],
  exports: [LoggerService],
})
export class SharedModule {}
```

## 💻 Uso

### Niveles de Log

#### Log (Info)
Para información general de flujo de la aplicación:

```typescript
this.logger.log('User successfully created');
this.logger.log('Processing payment', { orderId: '123', amount: 100 });
```

#### Error
Para errores y excepciones:

```typescript
try {
  await this.processPayment();
} catch (error) {
  this.logger.error(error, { orderId: '123', userId: 'abc' });
  throw error;
}
```

#### Warn
Para advertencias que no detienen la ejecución:

```typescript
this.logger.warn('Deprecated API called', { endpoint: '/old-api' });
this.logger.warn('Rate limit approaching', { remaining: 10 });
```

#### Debug
Para información de debugging (solo en desarrollo):

```typescript
this.logger.debug('Database query executed', {
  query: 'SELECT * FROM users',
  duration: '45ms',
});
```

#### Verbose
Para información muy detallada:

```typescript
this.logger.verbose('Cache hit', { key: 'user:123', ttl: 3600 });
```

### Context Tracking

El logger automáticamente incluye:
- **Request ID**: Rastreable a través de múltiples servicios
- **Context**: Nombre del servicio/clase
- **Timestamp**: Fecha y hora del log

```typescript
// Output ejemplo:
{
  "level": "log",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "content": "User successfully created",
  "context": "UserService",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

## 🔍 Patrones de Uso

### Patrón 1: Logging en Servicios

```typescript
@Injectable()
export class OrderService {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(OrderService.name);
  }

  async createOrder(data: CreateOrderDto): Promise<Order> {
    this.logger.log('Creating order', {
      userId: data.userId,
      items: data.items.length,
    });

    try {
      const order = await this.orderRepository.save(data);
      this.logger.log('Order created successfully', { orderId: order.id });
      return order;
    } catch (error) {
      this.logger.error(error, {
        operation: 'createOrder',
        userId: data.userId,
      });
      throw error;
    }
  }
}
```

### Patrón 2: Logging en Controladores

```typescript
@Controller('users')
export class UserController {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(UserController.name);
  }

  @Post()
  async create(@Body() data: CreateUserDto) {
    this.logger.log('Received create user request', {
      email: data.email,
    });

    const user = await this.userService.create(data);

    this.logger.log('User created', { userId: user.id });
    return user;
  }
}
```

### Patrón 3: Logging de Operaciones Largas

```typescript
async processLargeFile(fileId: string) {
  const startTime = Date.now();

  this.logger.log('Starting file processing', { fileId });

  try {
    await this.heavyOperation(fileId);

    const duration = Date.now() - startTime;
    this.logger.log('File processing completed', {
      fileId,
      duration: `${duration}ms`,
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    this.logger.error(error, {
      fileId,
      duration: `${duration}ms`,
      stage: 'processing',
    });
    throw error;
  }
}
```

### Patrón 4: Logging de Errores con Context

```typescript
async updateUser(id: string, data: UpdateUserDto) {
  try {
    const user = await this.userRepository.findOne(id);

    if (!user) {
      this.logger.warn('User not found for update', { userId: id });
      throw new NotFoundException('User not found');
    }

    return await this.userRepository.update(id, data);
  } catch (error) {
    this.logger.error(error, {
      operation: 'updateUser',
      userId: id,
      attemptedChanges: Object.keys(data),
    });
    throw error;
  }
}
```

## 🔗 Integración con Request Tracking

El logger se integra automáticamente con el `ContextRequestMiddleware` para rastrear requests:

```typescript
// Middleware establece el requestId
export class ContextRequestMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const requestId = req.headers['x-request-id'] || v4();
    this.als.run({ requestId }, () => next());
  }
}

// Logger automáticamente incluye el requestId
this.logger.log('Processing request'); 
// Output incluye: "requestId": "a1b2c3d4..."
```

## 📊 Formato de Salida

### Log Normal
```json
{
  "level": "log",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "content": "User created",
  "context": "UserService",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Error Log
```json
{
  "level": "error",
  "timestamp": "2025-10-23T10:30:45.123Z",
  "message": "Database connection failed",
  "context": "DatabaseService",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "stack": "Error: Database connection failed\n    at DatabaseService.connect..."
}
```

## ⚙️ Configuración

### Scope TRANSIENT

El servicio usa `Scope.TRANSIENT` para que cada inyección tenga su propia instancia:

```typescript
@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService extends ConsoleLogger {
  // Cada servicio tendrá su propia instancia
}
```

Esto permite que cada servicio tenga su propio contexto independiente.

### Formato JSON

El logger está configurado para usar formato JSON:

```typescript
constructor() {
  super({ json: true });
}
```

Esto facilita el parsing y análisis de logs en herramientas de monitoreo.

## 🧪 Testing

### Mock del Logger

```typescript
describe('UserService', () => {
  let service: UserService;
  let logger: LoggerService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: LoggerService,
          useValue: {
            log: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
            verbose: jest.fn(),
            setContext: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    logger = module.get<LoggerService>(LoggerService);
  });

  it('should log user creation', async () => {
    await service.createUser({ email: 'test@example.com' });

    expect(logger.log).toHaveBeenCalledWith(
      'Creating new user',
      expect.objectContaining({ email: 'test@example.com' }),
    );
  });

  it('should log errors', async () => {
    const error = new Error('Database error');
    jest.spyOn(service['userRepository'], 'save').mockRejectedValue(error);

    await expect(service.createUser({})).rejects.toThrow();

    expect(logger.error).toHaveBeenCalledWith(
      error,
      expect.objectContaining({ operation: 'createUser' }),
    );
  });
});
```

## 📋 Best Practices

### ✅ DO

1. **Siempre establece el contexto** en el constructor:
   ```typescript
   constructor(private readonly logger: LoggerService) {
     this.logger.setContext(MyService.name);
   }
   ```

2. **Incluye información relevante** en los logs:
   ```typescript
   this.logger.log('Order created', { orderId, userId, total });
   ```

3. **Log errores con contexto**:
   ```typescript
   this.logger.error(error, { operation: 'processPayment', orderId });
   ```

4. **Usa el nivel apropiado**:
   - `log`: Información general
   - `error`: Errores que requieren atención
   - `warn`: Advertencias
   - `debug`: Información de debugging
   - `verbose`: Detalles muy específicos

### ❌ DON'T

1. **No loguees información sensible**:
   ```typescript
   // ❌ Mal
   this.logger.log('User login', { password: user.password });
   
   // ✅ Bien
   this.logger.log('User login', { userId: user.id });
   ```

2. **No uses console.log directamente**:
   ```typescript
   // ❌ Mal
   console.log('User created');
   
   // ✅ Bien
   this.logger.log('User created');
   ```

3. **No loguees en cada línea**:
   ```typescript
   // ❌ Mal - demasiado verbose
   this.logger.log('Starting validation');
   this.logger.log('Validation passed');
   this.logger.log('Starting save');
   
   // ✅ Bien
   this.logger.log('Creating user');
   this.logger.log('User created', { userId });
   ```

## 🔍 Troubleshooting

### Request ID no aparece en logs

**Problema**: Los logs no incluyen el `requestId`.

**Solución**: Verifica que el `ContextRequestMiddleware` esté configurado:

```typescript
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ContextRequestMiddleware).forRoutes('*');
  }
}
```

### Logs duplicados

**Problema**: Los mismos logs aparecen múltiples veces.

**Solución**: Verifica que no estés creando múltiples instancias del logger manualmente. Usa siempre inyección de dependencias.

### Context no se muestra

**Problema**: El campo `context` aparece como `undefined`.

**Solución**: Asegúrate de llamar `setContext()` en el constructor:

```typescript
constructor(private readonly logger: LoggerService) {
  this.logger.setContext(MyService.name);
}
```

## 🔗 Referencias

- **Servicios relacionados**: 
  - [Error Service](./error-service.md) - Usa logger para errores
  - [HTTP Connector](./http-connector-service.md) - Usa logger para HTTP requests
  - [Core Components](./core-components.md) - Request tracking

- **Dependencias externas**:
  - NestJS ConsoleLogger
  - AsyncLocalStorage (Node.js)

## 📚 Recursos Adicionales

- [NestJS Logger Documentation](https://docs.nestjs.com/techniques/logger)
- [AsyncLocalStorage Node.js](https://nodejs.org/api/async_context.html#class-asynclocalstorage)
- [Structured Logging Best Practices](https://www.loggly.com/ultimate-guide/node-logging-basics/)

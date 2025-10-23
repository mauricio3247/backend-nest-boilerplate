# Guía Rápida: Cuándo Usar Cada Servicio

Esta guía te ayudará a decidir rápidamente qué servicio compartido usar en diferentes escenarios.

## 🔍 Tabla de Decisión Rápida

| Necesito... | Usar | Ejemplo |
|-------------|------|---------|
| Registrar información | **Logger Service** | `this.logger.log('User created')` |
| Leer configuración | **Config Service** | `this.config.get('DATABASE_HOST')` |
| Lanzar un error | **Error Service** | `this.error.notFound('User')` |
| Llamar API externa | **HTTP Connector** | `this.http.get('/users')` |
| Proteger endpoint | **Auth Module** | `@Get()` (automático) |
| Endpoint público | **Auth Module** | `@Public()` |
| Datos del usuario | **Auth Module** | `req.user.userId` |
| Rastrear request | **Core Components** | Automático con middleware |

## 📖 Escenarios Comunes

### Escenario 1: Crear un Nuevo Servicio

```typescript
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger.service';
import { ErrorAppService } from '@shared/error/error-app.service';
import { ConfigAppService } from '@shared/config/config-app.service';

@Injectable()
export class MyNewService {
  constructor(
    private readonly logger: LoggerService,      // ✅ Para logging
    private readonly error: ErrorAppService,     // ✅ Para errores
    private readonly config: ConfigAppService,   // ✅ Para configuración
  ) {
    this.logger.setContext(MyNewService.name);  // ✅ Siempre establece contexto
  }

  async doSomething(id: string) {
    this.logger.log('Doing something', { id });

    const item = await this.findItem(id);
    
    if (!item) {
      this.error.notFound('Item', { id });      // ✅ Lanza error tipado
    }

    return item;
  }
}
```

### Escenario 2: Crear un Controlador

```typescript
import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { Public } from '@shared/auth/public.decorator';
import { LoggerService } from '@shared/logger/logger.service';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ProductController.name);
  }

  // Endpoint público
  @Public()
  @Get()
  findAll() {
    this.logger.log('Listing all products');
    return this.productService.findAll();
  }

  // Endpoint protegido (automático)
  @Post()
  create(@Body() data: CreateProductDto, @Request() req) {
    const userId = req.user.userId;  // ✅ Datos del usuario autenticado
    this.logger.log('Creating product', { userId });
    return this.productService.create(data, userId);
  }

  // Endpoint protegido
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }
}
```

### Escenario 3: Integrar API Externa

```typescript
import { Injectable } from '@nestjs/common';
import { HttpConnectorService } from '@shared/http-conector/http-conector.service';
import { ConfigAppService } from '@shared/config/config-app.service';
import { LoggerService } from '@shared/logger/logger.service';

@Injectable()
export class StripeService {
  constructor(
    private readonly http: HttpConnectorService,
    private readonly config: ConfigAppService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(StripeService.name);

    // ✅ Configurar HTTP connector
    const apiKey = this.config.get('STRIPE_API_KEY');
    this.http.configureInstance({
      baseURL: 'https://api.stripe.com',
      timeout: 10000,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });
  }

  async createPayment(amount: number) {
    this.logger.log('Creating payment', { amount });
    
    return this.http.post<PaymentDto, PaymentResponseDto>(
      '/payments',
      { amount, currency: 'usd' },
    );
  }
}
```

### Escenario 4: Manejo de Errores Completo

```typescript
@Injectable()
export class OrderService {
  constructor(
    private readonly error: ErrorAppService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(OrderService.name);
  }

  async createOrder(data: CreateOrderDto, user: AuthJwtPayload) {
    // Validación de entrada
    if (!data.items || data.items.length === 0) {
      this.error.badRequest('Order must contain items');
    }

    // Validación de negocio
    const total = this.calculateTotal(data.items);
    if (total < 0) {
      this.error.throw(
        'VALIDATION_FAILED',
        'Invalid order total',
        { total },
      );
    }

    // Verificar permisos
    if (!user.isShopperUser() && !user.roles.includes('admin')) {
      this.error.throw(
        'AUTH_INSUFFICIENT_PERMISSIONS',
        'Cannot create orders',
        { userId: user.userId, roles: user.roles },
      );
    }

    // Manejo de errores de BD
    try {
      return await this.orderRepository.save({
        ...data,
        userId: user.userId,
      });
    } catch (error) {
      this.logger.error(error, { operation: 'createOrder' });

      if (error.code === '23505') {
        this.error.conflict('Order already exists');
      }

      this.error.throw(
        'DATABASE_ERROR',
        'Failed to create order',
        { userId: user.userId },
        error,
      );
    }
  }
}
```

### Escenario 5: Configuración Dinámica

```typescript
@Injectable()
export class EmailService {
  private transporter: any;

  constructor(
    private readonly config: ConfigAppService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(EmailService.name);
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const env = this.config.get('APP_ENV');

    if (env === 'production') {
      // ✅ Configuración de producción
      this.transporter = nodemailer.createTransport({
        host: this.config.get('EMAIL_HOST'),
        port: this.config.get('EMAIL_PORT'),
        secure: this.config.get('EMAIL_SECURE'),
        auth: {
          user: this.config.get('EMAIL_USER'),
          pass: this.config.get('EMAIL_PASS'),
        },
      });
    } else {
      // ✅ Mock para desarrollo
      this.logger.warn('Email service in development mode');
      this.transporter = null;
    }
  }

  async sendEmail(to: string, subject: string, body: string) {
    if (!this.transporter) {
      this.logger.log('Mock email sent', { to, subject });
      return { success: true, mock: true };
    }

    try {
      const result = await this.transporter.sendMail({
        from: this.config.get('EMAIL_FROM'),
        to,
        subject,
        html: body,
      });

      this.logger.log('Email sent', { to, subject, messageId: result.messageId });
      return { success: true, messageId: result.messageId };
    } catch (error) {
      this.logger.error(error, { to, subject });
      throw error;
    }
  }
}
```

## 🎯 Patrones por Tipo de Archivo

### Service Pattern

```typescript
@Injectable()
export class MyService {
  constructor(
    private readonly logger: LoggerService,       // Logging
    private readonly error: ErrorAppService,      // Errors
    private readonly config: ConfigAppService,    // Config (si necesario)
    private readonly http: HttpConnectorService,  // HTTP (si necesario)
  ) {
    this.logger.setContext(MyService.name);
  }
}
```

### Controller Pattern

```typescript
@Controller('resource')
export class MyController {
  constructor(
    private readonly service: MyService,
    private readonly logger: LoggerService,
    private readonly error: ErrorAppService,  // Si necesitas validación manual
  ) {
    this.logger.setContext(MyController.name);
  }

  @Public()  // Solo si es público
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() data: CreateDto, @Request() req) {
    const userId = req.user.userId;  // Usuario autenticado
    return this.service.create(data, userId);
  }
}
```

### Repository Pattern

```typescript
@Injectable()
export class MyRepository {
  constructor(
    private readonly logger: LoggerService,
    private readonly error: ErrorAppService,
  ) {
    this.logger.setContext(MyRepository.name);
  }

  async save(entity: Entity) {
    try {
      return await this.repository.save(entity);
    } catch (error) {
      this.logger.error(error, { operation: 'save' });

      if (error.code === '23505') {
        this.error.conflict('Entity already exists');
      }

      this.error.throw('DATABASE_ERROR', 'Save failed', {}, error);
    }
  }
}
```

## 🚫 Anti-Patrones (NO hacer)

### ❌ No usar console.log

```typescript
// ❌ MAL
console.log('User created');

// ✅ BIEN
this.logger.log('User created');
```

### ❌ No usar process.env directamente

```typescript
// ❌ MAL
const port = process.env.PORT;

// ✅ BIEN
const port = this.config.get('APP_PORT');
```

### ❌ No lanzar Error genérico

```typescript
// ❌ MAL
throw new Error('User not found');

// ✅ BIEN
this.error.notFound('User');
```

### ❌ No usar axios directamente

```typescript
// ❌ MAL
import axios from 'axios';
const response = await axios.get('https://api.com/data');

// ✅ BIEN
const data = await this.http.get<DataDto>('/data');
```

### ❌ No hardcodear secretos

```typescript
// ❌ MAL
const secret = 'my-secret-key';

// ✅ BIEN
const secret = this.config.get('JWT_SECRET');
```

### ❌ No ignorar errores

```typescript
// ❌ MAL
try {
  await this.process();
} catch (error) {
  // Ignorado - ¡Error perdido!
}

// ✅ BIEN
try {
  await this.process();
} catch (error) {
  this.logger.error(error);
  throw error; // o manejar apropiadamente
}
```

## 📝 Checklist para Nuevo Código

Cuando crees un nuevo servicio o controlador, verifica:

- [ ] ¿Inyecté LoggerService?
- [ ] ¿Establecí el contexto con `setContext()`?
- [ ] ¿Inyecté ErrorAppService para errores?
- [ ] ¿Uso ConfigAppService en lugar de process.env?
- [ ] ¿Uso HttpConnectorService para APIs externas?
- [ ] ¿Marqué endpoints públicos con `@Public()`?
- [ ] ¿Accedo al usuario con `req.user` en lugar de confiar en el body?
- [ ] ¿Logueo operaciones importantes?
- [ ] ¿Manejo errores apropiadamente?
- [ ] ¿Incluyo contexto relevante en logs y errores?

## 🔗 Enlaces Rápidos a Documentación

- [Logger Service](./logger-service.md) - Sistema de logging
- [Config Service](./config-service.md) - Gestión de configuración
- [Error Service](./error-service.md) - Manejo de errores
- [HTTP Connector Service](./http-connector-service.md) - Cliente HTTP
- [Auth Module](./auth-module.md) - Autenticación JWT
- [Core Components](./core-components.md) - Middleware y filtros

## 💡 Tips de Productividad

### Snippet para Nuevo Servicio

```typescript
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger.service';
import { ErrorAppService } from '@shared/error/error-app.service';

@Injectable()
export class ServiceNameService {
  constructor(
    private readonly logger: LoggerService,
    private readonly error: ErrorAppService,
  ) {
    this.logger.setContext(ServiceNameService.name);
  }

  // Tus métodos aquí
}
```

### Snippet para Nuevo Controlador

```typescript
import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { Public } from '@shared/auth/public.decorator';
import { LoggerService } from '@shared/logger/logger.service';

@Controller('resource-name')
export class ResourceNameController {
  constructor(
    private readonly service: ResourceNameService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ResourceNameController.name);
  }

  @Public()
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() data: CreateDto, @Request() req) {
    const userId = req.user.userId;
    return this.service.create(data, userId);
  }
}
```

## 🎓 Orden de Aprendizaje Recomendado

Si eres nuevo en el proyecto, aprende los servicios en este orden:

1. **Logger Service** - Fundamental para debugging
2. **Error Service** - Manejo consistente de errores
3. **Config Service** - Gestión de configuración
4. **Auth Module** - Seguridad de endpoints
5. **HTTP Connector** - Integraciones externas
6. **Core Components** - Funcionalidad avanzada

## 📞 ¿Necesitas Ayuda?

- **Documentación completa**: Ver archivos individuales en `/docs/base/`
- **Ejemplos de código**: Buscar en `/src/user/` para ver implementaciones reales
- **Preguntas**: Consultar con el equipo o revisar los tests unitarios

---

**Última actualización**: Octubre 2025

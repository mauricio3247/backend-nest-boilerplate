# 🏗️ Arquitectura de Servicios Compartidos

Este documento proporciona una visión visual de cómo están organizados e integrados los servicios compartidos.

## 📐 Diagrama de Arquitectura General

```
┌─────────────────────────────────────────────────────────────────┐
│                         Application Layer                        │
│                    (Controllers & Modules)                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SharedModule (Global)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │    Logger    │  │    Error     │  │   Config     │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │     HTTP     │  │     Auth     │  │     Core     │          │
│  │  Connector   │  │    Module    │  │ Components   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Infrastructure Layer                          │
│         (Database, External APIs, File System)                   │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Flujo de Request Completo

```
1. HTTP Request
   │
   ▼
2. ContextRequestMiddleware
   ├─ Genera/Extrae Request ID
   └─ Almacena en AsyncLocalStorage
   │
   ▼
3. AuthJwtGuard
   ├─ Verifica JWT Token
   ├─ Extrae AuthJwtPayload
   └─ Permite/Rechaza request
   │
   ▼
4. Controller
   ├─ Recibe request
   ├─ Valida datos
   └─ Llama a Service
   │
   ▼
5. Service
   ├─ Logger.log() → incluye requestId
   ├─ Lógica de negocio
   ├─ Llama a Repository/APIs
   └─ Retorna resultado o lanza error
   │
   ▼
6. HttpExceptionFilter (si hay error)
   ├─ Captura ErrorApp/HttpException
   ├─ Logger.error() → loguea con context
   └─ Transforma a respuesta HTTP
   │
   ▼
7. HTTP Response
   └─ JSON con statusCode, code, message, requestId
```

## 🎯 Diagrama de Dependencias

```
                    ┌─────────────┐
                    │   ALS_TOKEN │
                    │  (Symbol)   │
                    └─────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
    ┌──────────┐   ┌───────────┐   ┌──────────────┐
    │  Logger  │   │   Core    │   │  Exception   │
    │ Service  │   │Middleware │   │    Filter    │
    └──────────┘   └───────────┘   └──────────────┘
          │
          │
          ▼
    ┌──────────────────┐
    │  HTTP Connector  │
    │    (usa Logger)  │
    └──────────────────┘
          │
          │
          ▼
    ┌──────────────────┐
    │  Error Service   │
    │  (usa Logger)    │
    └──────────────────┘


    ┌──────────────┐
    │    Config    │
    │   Service    │
    └──────────────┘
          │
          │
          ▼
    ┌──────────────┐
    │     Auth     │
    │    Module    │
    │ (usa Config) │
    └──────────────┘
```

## 🔐 Flujo de Autenticación

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Request                            │
│  GET /api/users/profile                                      │
│  Headers: { Authorization: "Bearer eyJ..." }                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
            ┌───────────────────────────────┐
            │   AuthJwtGuard (Global)       │
            └───────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
        ┌──────────────┐        ┌──────────────┐
        │  @Public()?  │        │  Has Token?  │
        │     Yes      │        │      No      │
        └──────────────┘        └──────────────┘
                │                       │
                │                       ▼
                │               ┌──────────────┐
                │               │ Return 401   │
                │               │ Unauthorized │
                │               └──────────────┘
                │
                ▼
        ┌──────────────────┐
        │ AuthJwtStrategy  │
        │ Validates Token  │
        └──────────────────┘
                │
                ├─ Valid ──────────┐
                │                  │
                ▼                  ▼
        ┌──────────────┐   ┌──────────────┐
        │ Extract      │   │ Continue to  │
        │ Payload      │   │ Controller   │
        │ (req.user)   │   │              │
        └──────────────┘   └──────────────┘
```

## 📝 Flujo de Logging

```
┌──────────────────────────────────────────────────────────────┐
│                      Service Layer                            │
│  this.logger.log('User created', { userId: '123' })          │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    LoggerService                              │
│  - Get requestId from AsyncLocalStorage                      │
│  - Add timestamp                                              │
│  - Add context                                                │
│  - Format as JSON                                             │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                     Console Output                            │
│  {                                                            │
│    "level": "log",                                            │
│    "timestamp": "2025-10-23T10:30:45.123Z",                  │
│    "content": "User created",                                 │
│    "context": "UserService",                                  │
│    "requestId": "a1b2c3d4...",                                │
│    "userId": "123"                                            │
│  }                                                            │
└──────────────────────────────────────────────────────────────┘
```

## 🚨 Flujo de Manejo de Errores

```
┌──────────────────────────────────────────────────────────────┐
│                      Service Layer                            │
│  const user = await this.userRepo.findOne(id);               │
│  if (!user) {                                                 │
│    this.error.notFound('User', { userId: id });              │
│  }                                                            │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                   ErrorAppService                             │
│  throw new ErrorApp('RESOURCE_NOT_FOUND', ...)               │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                  HttpExceptionFilter                          │
│  1. Catch ErrorApp                                            │
│  2. Log error with context                                    │
│  3. Extract HTTP status (404)                                 │
│  4. Format response                                           │
│  5. Include requestId                                         │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                      HTTP Response                            │
│  Status: 404                                                  │
│  {                                                            │
│    "statusCode": 404,                                         │
│    "code": "RESOURCE_NOT_FOUND",                              │
│    "message": "User not found",                               │
│    "timestamp": "2025-10-23T10:30:45.123Z",                  │
│    "path": "/users/123",                                      │
│    "requestId": "a1b2c3d4..."                                 │
│  }                                                            │
└──────────────────────────────────────────────────────────────┘
```

## 🌐 Flujo de HTTP Connector

```
┌──────────────────────────────────────────────────────────────┐
│                      Service Layer                            │
│  const data = await this.http.get('/external-api/users');   │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                  HttpConnectorService                         │
│  1. Configure Axios instance                                  │
│  2. Log request                                               │
│  3. Execute HTTP call                                         │
└──────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
        ┌──────────────┐        ┌──────────────┐
        │   Success    │        │    Error     │
        └──────────────┘        └──────────────┘
                │                       │
                │                       ▼
                │               ┌──────────────────┐
                │               │ Log error        │
                │               │ with context     │
                │               └──────────────────┘
                │                       │
                │                       ▼
                │               ┌──────────────────┐
                │               │ Throw ErrorApp   │
                │               │ EXTERNAL_SERVICE │
                │               │ _ERROR           │
                │               └──────────────────┘
                │                       │
                ▼                       ▼
        ┌─────────────────────────────────┐
        │   Return data to Service        │
        │   or                            │
        │   Caught by Exception Filter    │
        └─────────────────────────────────┘
```

## ⚙️ Flujo de Configuración

```
┌──────────────────────────────────────────────────────────────┐
│                    Application Start                          │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    ConfigModule Loads                         │
│  - Read .env files                                            │
│  - Load environment variables                                 │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                 ConfigAppService Init                         │
│  1. Get all env vars                                          │
│  2. Validate with Zod schema                                  │
│  3. Cache validated config                                    │
│  4. Throw error if validation fails                           │
└──────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
        ┌──────────────┐        ┌──────────────┐
        │  Valid       │        │  Invalid     │
        │  Config      │        │  Config      │
        └──────────────┘        └──────────────┘
                │                       │
                │                       ▼
                │               ┌──────────────┐
                │               │ App fails    │
                │               │ to start     │
                │               └──────────────┘
                │
                ▼
        ┌──────────────────────┐
        │  App continues        │
        │  Services can access  │
        │  config with          │
        │  this.config.get()    │
        └──────────────────────┘
```

## 🔄 Ciclo de Vida de un Request

```
Time →
│
├─ Request arrives
│  └─ ContextRequestMiddleware
│     ├─ Generate/Extract requestId
│     └─ Store in AsyncLocalStorage
│
├─ AuthJwtGuard
│  ├─ Check @Public decorator
│  ├─ Validate JWT token
│  └─ Extract user payload
│
├─ Controller receives request
│  ├─ Validate DTO
│  └─ Call Service
│
├─ Service executes
│  ├─ Logger.log() ← includes requestId
│  ├─ Business logic
│  ├─ Call Repository
│  ├─ Call External APIs (HTTP Connector)
│  └─ Return result / Throw error
│
├─ If error → HttpExceptionFilter
│  ├─ Catch exception
│  ├─ Logger.error() ← includes requestId
│  ├─ Format error response
│  └─ Include requestId in response
│
└─ Response sent to client
```

## 📊 Integración entre Servicios

```
┌─────────────────────────────────────────────────────────────┐
│                        UserService                           │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Dependencies:                                           │ │
│  │ • LoggerService      → Log operations                  │ │
│  │ • ErrorAppService    → Throw errors                    │ │
│  │ • ConfigAppService   → Read config                     │ │
│  │ • HttpConnectorService → Call external APIs            │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  async createUser(data: CreateUserDto) {                    │
│    this.logger.log('Creating user'); ───────┐               │
│                                             │               │
│    const config = this.config.get('...'); ──┼───┐           │
│                                             │   │           │
│    if (invalid) {                           │   │           │
│      this.error.badRequest('...'); ─────────┼───┼───┐       │
│    }                                        │   │   │       │
│                                             │   │   │       │
│    await this.http.post('/api/...'); ───────┼───┼───┼───┐   │
│  }                                          │   │   │   │   │
└─────────────────────────────────────────────┼───┼───┼───┼───┘
                                              │   │   │   │
                        ┌─────────────────────┘   │   │   │
                        ▼                         │   │   │
                  ┌──────────┐                    │   │   │
                  │  Logger  │                    │   │   │
                  │ Service  │                    │   │   │
                  └──────────┘                    │   │   │
                        ┌─────────────────────────┘   │   │
                        ▼                             │   │
                  ┌──────────┐                        │   │
                  │  Config  │                        │   │
                  │ Service  │                        │   │
                  └──────────┘                        │   │
                        ┌─────────────────────────────┘   │
                        ▼                                 │
                  ┌──────────┐                            │
                  │  Error   │                            │
                  │ Service  │                            │
                  └──────────┘                            │
                        ┌─────────────────────────────────┘
                        ▼
                  ┌──────────┐
                  │   HTTP   │
                  │Connector │
                  └──────────┘
```

## 🎯 Patrón de Inyección de Dependencias

```
Module Level
┌─────────────────────────────────────────┐
│          SharedModule (Global)          │
│  Providers: [                           │
│    LoggerService,                       │
│    ErrorAppService,                     │
│    ConfigAppService,                    │
│    HttpConnectorService,                │
│    ALS_TOKEN,                           │
│  ]                                      │
│  Exports: [all providers]               │
└─────────────────────────────────────────┘
               │
               │ Available globally
               │
               ▼
┌─────────────────────────────────────────┐
│         UserModule (Feature)            │
│  Imports: [SharedModule]                │
│  ↑ Automatically has access to          │
│    all shared services                  │
└─────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│          UserService                    │
│  constructor(                           │
│    private readonly logger,             │
│    private readonly error,              │
│    private readonly config,             │
│  ) {}                                   │
│  ↑ NestJS DI injects automatically      │
└─────────────────────────────────────────┘
```

## 🔐 Seguridad en Capas

```
┌─────────────────────────────────────────────────────────────┐
│  Layer 1: Request Level                                      │
│  • ContextRequestMiddleware → Request tracking               │
│  • Rate limiting (opcional)                                  │
│  • CORS configuration                                        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  Layer 2: Authentication                                     │
│  • AuthJwtGuard (Global) → Verify JWT                        │
│  • AuthJwtStrategy → Validate & extract payload              │
│  • @Public() decorator → Skip auth for specific endpoints    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  Layer 3: Authorization                                      │
│  • req.user.roles → Check roles                              │
│  • Custom guards → Business logic authorization              │
│  • Resource ownership checks                                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  Layer 4: Validation                                         │
│  • DTOs with class-validator                                 │
│  • Business logic validation                                 │
│  • Database constraints                                      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  Layer 5: Error Handling                                     │
│  • HttpExceptionFilter → Catch all errors                    │
│  • ErrorAppService → Standardized errors                     │
│  • LoggerService → Audit trail                               │
└─────────────────────────────────────────────────────────────┘
```

## 📈 Escalabilidad

```
Development Environment
┌──────────────────────────┐
│   Single Node            │
│  ┌────────────────────┐  │
│  │  NestJS App        │  │
│  │  • All services    │  │
│  │  • In-memory cache │  │
│  │  • Local DB        │  │
│  └────────────────────┘  │
└──────────────────────────┘

Production Environment
┌────────────────────────────────────────────────────┐
│   Load Balancer                                    │
└────────────────────────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
┌────────────┐ ┌────────────┐ ┌────────────┐
│ NestJS     │ │ NestJS     │ │ NestJS     │
│ Instance 1 │ │ Instance 2 │ │ Instance 3 │
└────────────┘ └────────────┘ └────────────┘
        │           │           │
        └───────────┼───────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
┌────────────┐ ┌────────────┐ ┌────────────┐
│ Database   │ │ Redis      │ │ External   │
│ (Primary)  │ │ Cache      │ │ APIs       │
└────────────┘ └────────────┘ └────────────┘

• Shared services work seamlessly across instances
• RequestId tracking across load-balanced requests
• Centralized logging for all instances
• Stateless authentication with JWT
```

## 🧪 Testing Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Test Pyramid                               │
│                                                               │
│                      ┌─────┐                                 │
│                      │ E2E │                                 │
│                      └─────┘                                 │
│                  ┌─────────────┐                             │
│                  │ Integration │                             │
│                  └─────────────┘                             │
│              ┌─────────────────────┐                         │
│              │   Unit Tests        │                         │
│              └─────────────────────┘                         │
│                                                               │
│  Unit Tests:                                                 │
│  • Mock all shared services                                  │
│  • Test business logic in isolation                          │
│  • Fast execution                                            │
│                                                               │
│  Integration Tests:                                          │
│  • Test with real shared services                            │
│  • Mock external dependencies only                           │
│  • Test service interactions                                 │
│                                                               │
│  E2E Tests:                                                  │
│  • Full application testing                                  │
│  • Real HTTP requests                                        │
│  • Test complete user flows                                  │
└──────────────────────────────────────────────────────────────┘
```

## 📚 Referencias

Para más detalles sobre cada componente:

- [Logger Service](./logger-service.md)
- [Config Service](./config-service.md)
- [Error Service](./error-service.md)
- [HTTP Connector Service](./http-connector-service.md)
- [Auth Module](./auth-module.md)
- [Core Components](./core-components.md)

---

**Última actualización**: Octubre 2025

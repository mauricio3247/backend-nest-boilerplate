# Documentación de Servicios Compartidos

Este directorio contiene la documentación completa de todos los servicios compartidos del proyecto. Estos servicios están diseñados para promover la reutilización de código y mantener una arquitectura consistente en toda la aplicación.

## 📁 Estructura de Documentación

- **[Logger Service](./logger-service.md)** - Sistema de logging centralizado con tracking de requests
- **[Config Service](./config-service.md)** - Gestión de configuración tipada y validada
- **[Error Service](./error-service.md)** - Manejo estandarizado de errores
- **[HTTP Connector Service](./http-connector-service.md)** - Cliente HTTP para servicios externos
- **[Auth Module](./auth-module.md)** - Sistema de autenticación JWT
- **[Core Middleware & Filters](./core-components.md)** - Componentes core de la aplicación

## 🎯 Propósito General

Los servicios compartidos (`shared`) proporcionan funcionalidad común que puede ser utilizada en cualquier módulo de la aplicación. Están diseñados siguiendo los principios:

1. **Reutilización**: Evitar duplicación de código
2. **Consistencia**: Mantener patrones uniformes en toda la aplicación
3. **Mantenibilidad**: Centralizar lógica común para facilitar actualizaciones
4. **Escalabilidad**: Diseño modular que permite crecimiento
5. **Type Safety**: Uso de TypeScript para prevenir errores

## 🚀 Inicio Rápido

### Importación del Módulo Compartido

El módulo `SharedModule` es global y se importa automáticamente en el `app.module.ts`:

```typescript
import { SharedModule } from '@shared/shared.module';

@Module({
  imports: [SharedModule],
})
export class AppModule {}
```

### Uso de Servicios

Todos los servicios compartidos pueden ser inyectados en cualquier módulo:

```typescript
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger.service';
import { ErrorAppService } from '@shared/error/error-app.service';
import { ConfigAppService } from '@shared/config/config-app.service';

@Injectable()
export class MyService {
  constructor(
    private readonly logger: LoggerService,
    private readonly error: ErrorAppService,
    private readonly config: ConfigAppService,
  ) {
    this.logger.setContext(MyService.name);
  }
}
```

## 📚 Servicios Disponibles

### 1. Logger Service
Sistema de logging con tracking automático de requests y formato estructurado.
- ✅ Request ID automático
- ✅ Formato JSON estructurado
- ✅ Diferentes niveles de log
- ✅ Context tracking

### 2. Config Service
Gestión de configuración con validación Zod y tipado fuerte.
- ✅ Validación en tiempo de inicio
- ✅ Type-safe con autocompletado
- ✅ Valores por defecto
- ✅ Cache de configuración

### 3. Error Service
Manejo centralizado de errores con códigos estandarizados.
- ✅ Códigos de error predefinidos
- ✅ Mapeo automático a HTTP status
- ✅ Context adicional
- ✅ Stack trace preservation

### 4. HTTP Connector Service
Cliente HTTP wrapper sobre Axios con manejo de errores.
- ✅ Configuración centralizada
- ✅ Manejo automático de errores
- ✅ Logging integrado
- ✅ Timeout configurable

### 5. Auth Module
Sistema completo de autenticación JWT.
- ✅ Estrategia JWT
- ✅ Guard global
- ✅ Decorador @Public
- ✅ Payload tipado

### 6. Core Components
Middleware y filtros fundamentales.
- ✅ Request context tracking
- ✅ Exception filter global
- ✅ AsyncLocalStorage integration

## 🔗 Referencias Cruzadas

Los servicios compartidos están diseñados para trabajar juntos:

```
Logger ← Error Service (para logging de errores)
Logger ← HTTP Connector (para logging de requests HTTP)
Config → Auth Module (para secreto JWT)
Config → Logger (para configuración)
Error → HTTP Connector (para lanzar errores estandarizados)
ALS Token → Logger (para tracking de requests)
ALS Token → Exception Filter (para incluir request ID en respuestas)
```

## 📖 Convenciones

### Importaciones
Usa el alias `@shared` para importar servicios:

```typescript
import { LoggerService } from '@shared/logger/logger.service';
import { ErrorAppService } from '@shared/error/error-app.service';
```

### Context en Logger
Siempre establece el contexto del logger en el constructor:

```typescript
constructor(private readonly logger: LoggerService) {
  this.logger.setContext(MyService.name);
}
```

### Manejo de Errores
Usa el servicio de errores en lugar de lanzar excepciones directamente:

```typescript
// ❌ No hacer esto
throw new Error('User not found');

// ✅ Hacer esto
this.error.notFound('User');
```

### Configuración
Accede a la configuración de forma tipada:

```typescript
// ✅ Type-safe con autocompletado
const port = this.config.get('APP_PORT'); // number
const env = this.config.get('APP_ENV'); // 'development' | 'production' | 'test'
```

## 🔒 Seguridad

### JWT Authentication
Por defecto, todos los endpoints requieren autenticación. Usa el decorador `@Public()` para endpoints públicos:

```typescript
@Public()
@Get('health')
healthCheck() {
  return { status: 'ok' };
}
```

### Variables de Entorno
Nunca hardcodees secretos. Usa siempre el `ConfigAppService`:

```typescript
// ❌ No hacer esto
const secret = 'my-secret-key';

// ✅ Hacer esto
const secret = this.config.get('JWT_SECRET');
```

## 🧪 Testing

Los servicios compartidos están diseñados para ser fácilmente mockeables:

```typescript
const mockLogger = {
  log: jest.fn(),
  error: jest.fn(),
  setContext: jest.fn(),
};

const module = await Test.createTestingModule({
  providers: [
    MyService,
    { provide: LoggerService, useValue: mockLogger },
  ],
}).compile();
```

## 📈 Roadmap

- [ ] Métricas y monitoring integrado
- [ ] Rate limiting service
- [ ] Cache service (Redis)
- [ ] Email service
- [ ] File storage service
- [ ] Queue service

## 🤝 Contribución

Al agregar nuevos servicios compartidos:

1. Crear el servicio en `src/shared/[service-name]/`
2. Documentar en `docs/base/[service-name].md`
3. Exportar desde `SharedModule`
4. Agregar tests unitarios
5. Actualizar este README

## 📞 Soporte

Para preguntas sobre los servicios compartidos, consulta la documentación específica de cada servicio en este directorio.

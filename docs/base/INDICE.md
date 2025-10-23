# 📚 Índice de Documentación - Servicios Compartidos

## 🎯 Navegación Rápida

### Por Categoría

#### 🔐 Seguridad y Autenticación
- **[Auth Module](./auth-module.md)** - Sistema completo de autenticación JWT
  - Guard global automático
  - Decorador `@Public()` para endpoints públicos
  - Payload tipado del usuario
  - Verificación de roles

#### 📊 Observabilidad
- **[Logger Service](./logger-service.md)** - Sistema de logging centralizado
  - Request ID tracking
  - Formato JSON estructurado
  - Múltiples niveles de log
  - Context automático

#### ⚙️ Configuración
- **[Config Service](./config-service.md)** - Gestión de configuración tipada
  - Validación con Zod
  - Type-safe con autocompletado
  - Valores por defecto
  - Variables de entorno

#### 🚨 Manejo de Errores
- **[Error Service](./error-service.md)** - Sistema estandarizado de errores
  - Códigos de error predefinidos
  - Mapeo a HTTP status
  - Context adicional
  - Métodos helper

#### 🌐 Comunicación Externa
- **[HTTP Connector Service](./http-connector-service.md)** - Cliente HTTP para APIs externas
  - Wrapper sobre Axios
  - Manejo automático de errores
  - Configuración flexible
  - Logging integrado

#### 🏗️ Infraestructura Core
- **[Core Components](./core-components.md)** - Middleware y filtros fundamentales
  - Request tracking con AsyncLocalStorage
  - Exception filter global
  - Respuestas estandarizadas

### Por Caso de Uso

#### Quiero empezar a desarrollar
👉 **[Guía Rápida](./guia-rapida.md)** - Cuándo usar cada servicio y ejemplos prácticos

#### Quiero proteger endpoints
👉 **[Auth Module](./auth-module.md)** - Autenticación JWT lista para usar

#### Quiero hacer logging
👉 **[Logger Service](./logger-service.md)** - Sistema de logging completo

#### Quiero manejar errores
👉 **[Error Service](./error-service.md)** - Errores consistentes y tipados

#### Quiero llamar APIs externas
👉 **[HTTP Connector Service](./http-connector-service.md)** - Cliente HTTP configurado

#### Quiero leer configuración
👉 **[Config Service](./config-service.md)** - Acceso type-safe a variables de entorno

#### Quiero rastrear requests
👉 **[Core Components](./core-components.md)** - Request ID tracking automático

## 📖 Documentos Disponibles

| Documento | Descripción | Nivel | Tiempo de Lectura |
|-----------|-------------|-------|-------------------|
| [README.md](./README.md) | Visión general de todos los servicios | 🟢 Básico | 5 min |
| [guia-rapida.md](./guia-rapida.md) | Cuándo usar cada servicio | 🟢 Básico | 10 min |
| [logger-service.md](./logger-service.md) | Sistema de logging | 🟢 Básico | 15 min |
| [config-service.md](./config-service.md) | Gestión de configuración | 🟢 Básico | 15 min |
| [error-service.md](./error-service.md) | Manejo de errores | 🟡 Intermedio | 20 min |
| [http-connector-service.md](./http-connector-service.md) | Cliente HTTP | 🟡 Intermedio | 20 min |
| [auth-module.md](./auth-module.md) | Autenticación JWT | 🟡 Intermedio | 25 min |
| [core-components.md](./core-components.md) | Componentes core | 🔴 Avanzado | 30 min |

## 🎓 Rutas de Aprendizaje

### Para Desarrolladores Nuevos

1. **Inicio** (30 min)
   - [ ] Lee el [README.md](./README.md) principal
   - [ ] Lee la [Guía Rápida](./guia-rapida.md)
   - [ ] Revisa ejemplos en el código existente

2. **Fundamentos** (1 hora)
   - [ ] [Logger Service](./logger-service.md) - Aprende a loguear correctamente
   - [ ] [Error Service](./error-service.md) - Aprende a manejar errores
   - [ ] [Config Service](./config-service.md) - Aprende a leer configuración

3. **Desarrollo** (1.5 horas)
   - [ ] [Auth Module](./auth-module.md) - Aprende sobre autenticación
   - [ ] [HTTP Connector](./http-connector-service.md) - Aprende a integrar APIs
   - [ ] Crea tu primer servicio usando los componentes compartidos

4. **Avanzado** (1 hora)
   - [ ] [Core Components](./core-components.md) - Entiende el middleware y filtros
   - [ ] Revisa el código fuente de los servicios compartidos

### Para Desarrolladores Experimentados

1. **Revisión Rápida** (20 min)
   - [ ] [README.md](./README.md)
   - [ ] [Guía Rápida](./guia-rapida.md)
   - [ ] Escanea los documentos específicos según necesites

2. **Deep Dive** (según necesidad)
   - [ ] Lee documentos específicos cuando necesites usar ese servicio
   - [ ] Revisa código fuente para detalles de implementación

### Para Arquitectos / Tech Leads

1. **Arquitectura** (2 horas)
   - [ ] Lee todos los documentos en orden
   - [ ] Revisa el código fuente de los servicios
   - [ ] Analiza patrones de integración
   - [ ] Identifica áreas de mejora

## 🔍 Búsqueda por Término

### Authentication / Security
- [Auth Module](./auth-module.md) - JWT, Guards, @Public
- [Error Service](./error-service.md) - AUTH_* error codes

### Logging / Monitoring
- [Logger Service](./logger-service.md) - Log, Error, Warn, Debug
- [Core Components](./core-components.md) - Request tracking

### Configuration / Environment
- [Config Service](./config-service.md) - .env, Zod validation

### HTTP / APIs
- [HTTP Connector Service](./http-connector-service.md) - Axios, REST APIs
- [Error Service](./error-service.md) - EXTERNAL_SERVICE_ERROR

### Error Handling
- [Error Service](./error-service.md) - ErrorApp, Error codes
- [Core Components](./core-components.md) - Exception filter

### Request Context
- [Core Components](./core-components.md) - AsyncLocalStorage, Request ID
- [Logger Service](./logger-service.md) - Request tracking

## 📊 Matriz de Dependencias

```
┌─────────────────────────────────────────────────────┐
│                   SharedModule                       │
│                     (Global)                         │
└─────────────────────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
    ┌─────────┐     ┌─────────┐    ┌──────────┐
    │ Logger  │     │  Error  │    │  Config  │
    │ Service │     │ Service │    │  Service │
    └─────────┘     └─────────┘    └──────────┘
          │               │               │
          │               │               │
          ▼               ▼               ▼
    ┌──────────────────────────────────────────┐
    │       HTTP Connector Service              │
    │    (usa Logger, Error, Config)            │
    └──────────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
    ┌─────────┐     ┌─────────┐    ┌──────────┐
    │  Auth   │     │  Core   │    │   ALS    │
    │ Module  │     │Components│   │  Token   │
    └─────────┘     └─────────┘    └──────────┘
          │               │               │
          └───────────────┼───────────────┘
                          │
                          ▼
                 ┌─────────────────┐
                 │   Tu Código     │
                 │  (User Module)  │
                 └─────────────────┘
```

## 🛠️ Herramientas de Desarrollo

### VS Code Snippets

Crea snippets para acelerar el desarrollo. Edita `.vscode/snippets.json`:

```json
{
  "NestJS Service with Shared": {
    "prefix": "nest-service-shared",
    "body": [
      "import { Injectable } from '@nestjs/common';",
      "import { LoggerService } from '@shared/logger/logger.service';",
      "import { ErrorAppService } from '@shared/error/error-app.service';",
      "",
      "@Injectable()",
      "export class ${1:ServiceName}Service {",
      "  constructor(",
      "    private readonly logger: LoggerService,",
      "    private readonly error: ErrorAppService,",
      "  ) {",
      "    this.logger.setContext(${1:ServiceName}Service.name);",
      "  }",
      "",
      "  $0",
      "}"
    ]
  }
}
```

### Configuración de ESLint

Asegúrate de seguir las mejores prácticas:

```javascript
// eslint.config.mjs
export default [
  {
    rules: {
      // Forzar uso de shared services
      'no-console': 'error', // ❌ No console.log
      'no-process-env': 'error', // ❌ No process.env
    },
  },
];
```

## 📝 Templates

### Template para Nuevo Servicio

```typescript
// src/my-module/my-module.service.ts
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger.service';
import { ErrorAppService } from '@shared/error/error-app.service';
import { ConfigAppService } from '@shared/config/config-app.service';

@Injectable()
export class MyModuleService {
  constructor(
    private readonly logger: LoggerService,
    private readonly error: ErrorAppService,
    private readonly config: ConfigAppService,
  ) {
    this.logger.setContext(MyModuleService.name);
  }

  async findOne(id: string) {
    this.logger.log('Finding item', { id });

    const item = await this.repository.findOne(id);

    if (!item) {
      this.error.notFound('Item', { id });
    }

    return item;
  }
}
```

### Template para Nuevo Controlador

```typescript
// src/my-module/my-module.controller.ts
import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { Public } from '@shared/auth/public.decorator';
import { LoggerService } from '@shared/logger/logger.service';

@Controller('my-resource')
export class MyModuleController {
  constructor(
    private readonly service: MyModuleService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(MyModuleController.name);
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

## 🔗 Enlaces Externos Útiles

### NestJS
- [Documentación Oficial](https://docs.nestjs.com/)
- [GitHub Repository](https://github.com/nestjs/nest)

### Librerías Utilizadas
- [Zod](https://zod.dev/) - Validación de schemas
- [Axios](https://axios-http.com/) - Cliente HTTP
- [Passport JWT](http://www.passportjs.org/packages/passport-jwt/) - Autenticación
- [AsyncLocalStorage](https://nodejs.org/api/async_context.html) - Context tracking

### Best Practices
- [12-Factor App](https://12factor.net/) - Metodología para aplicaciones
- [OWASP Top 10](https://owasp.org/www-project-top-ten/) - Seguridad
- [REST API Guidelines](https://restfulapi.net/) - Diseño de APIs

## 💬 Contribuir a la Documentación

### Cómo Agregar Documentación

1. Crea el archivo en `/docs/base/`
2. Sigue la estructura de los documentos existentes
3. Incluye ejemplos prácticos
4. Actualiza este índice
5. Actualiza el README principal

### Estructura Recomendada

```markdown
# Nombre del Servicio

## 📝 Descripción
## 🎯 Propósito
## 🔧 Características
## 📦 Ubicación
## 🚀 Integración
## 💻 Uso
## 🎨 Patrones de Uso
## 🧪 Testing
## 📋 Best Practices
## 🔗 Referencias
## 📚 Recursos Adicionales
```

## 📞 Soporte

¿Tienes preguntas sobre la documentación?

1. **Revisa los ejemplos** en el código existente (`/src/user/`)
2. **Consulta los tests** para ver casos de uso reales
3. **Pregunta al equipo** si algo no está claro
4. **Mejora la documentación** si encuentras áreas confusas

---

**Última actualización**: Octubre 2025  
**Versión**: 1.0.0  
**Mantenedores**: Equipo de Backend

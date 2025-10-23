# Config Service

## 📝 Descripción

El `ConfigAppService` es un servicio de gestión de configuración que proporciona acceso tipado y validado a las variables de entorno de la aplicación. Utiliza Zod para validación en tiempo de inicio y ofrece autocompletado completo con TypeScript.

## 🎯 Propósito

- Centralizar la gestión de configuración de la aplicación
- Validar variables de entorno al inicio de la aplicación
- Proporcionar type-safety y autocompletado para configuraciones
- Prevenir errores en tiempo de ejecución por configuración inválida
- Facilitar valores por defecto para desarrollo

## 🔧 Características

- ✅ Validación con Zod en tiempo de inicio
- ✅ Type-safety completo con TypeScript
- ✅ Autocompletado en IDE
- ✅ Valores por defecto para desarrollo
- ✅ Caché de configuración (una sola validación)
- ✅ Mensajes de error descriptivos
- ✅ Soporte para múltiples tipos de datos

## 📦 Ubicación

```
src/shared/config/
├── config-app.service.ts  # Servicio principal
├── config.module.ts       # Módulo de configuración
└── config.schemas.ts      # Schemas de validación Zod
```

## 🚀 Integración

### 1. Inyección de Dependencia

El servicio está disponible globalmente a través del `SharedModule`:

```typescript
import { Injectable } from '@nestjs/common';
import { ConfigAppService } from '@shared/config/config-app.service';

@Injectable()
export class DatabaseService {
  constructor(private readonly config: ConfigAppService) {}

  async connect() {
    const host = this.config.get('DATABASE_HOST');
    const port = this.config.get('DATABASE_PORT');
    const username = this.config.get('DATABASE_USERNAME');
    
    // Conectar a la base de datos...
  }
}
```

### 2. Configuración del Módulo

El módulo está configurado en `ConfigModule`:

```typescript
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      cache: true,
    }),
  ],
  providers: [ConfigAppService],
  exports: [ConfigAppService],
})
export class ConfigModule {}
```

## 💻 Uso

### Acceso Básico a Configuración

```typescript
@Injectable()
export class AppService {
  constructor(private readonly config: ConfigAppService) {}

  getAppInfo() {
    // Type-safe: el tipo es inferido automáticamente
    const port = this.config.get('APP_PORT');        // number
    const env = this.config.get('APP_ENV');          // 'development' | 'production' | 'test'
    const name = this.config.get('APP_NAME');        // string
    const version = this.config.get('APP_VERSION');  // string

    return { port, env, name, version };
  }
}
```

### Configuración de Base de Datos

```typescript
@Injectable()
export class DatabaseConfig {
  constructor(private readonly config: ConfigAppService) {}

  getDatabaseConfig() {
    return {
      type: 'postgres',
      host: this.config.get('DATABASE_HOST'),
      port: this.config.get('DATABASE_PORT'),
      username: this.config.get('DATABASE_USERNAME'),
      password: this.config.get('DATABASE_PASSWORD'),
      database: this.config.get('DATABASE_NAME'),
      ssl: this.config.get('DATABASE_SSL'),
      synchronize: this.config.get('DATABASE_SYNCHRONIZE'),
    };
  }
}
```

### Configuración de JWT

```typescript
@Injectable()
export class AuthService {
  constructor(private readonly config: ConfigAppService) {}

  generateToken(payload: any) {
    const secret = this.config.get('JWT_SECRET');
    const expiresIn = this.config.get('JWT_EXPIRES_IN');
    
    return jwt.sign(payload, secret, { expiresIn });
  }

  getJwtConfig() {
    return {
      secret: this.config.get('JWT_SECRET'),
      signOptions: {
        expiresIn: this.config.get('JWT_EXPIRES_IN'),
      },
    };
  }
}
```

### Verificar si Existe una Configuración

```typescript
checkEmailConfig() {
  if (this.config.has('EMAIL_HOST') && this.config.has('EMAIL_USER')) {
    // Email está configurado
    return this.setupEmailService();
  } else {
    // Email no está configurado
    this.logger.warn('Email service not configured');
  }
}
```

### Obtener Toda la Configuración

```typescript
getAllConfig() {
  const allConfig = this.config.getAll();
  // Útil para debugging (no incluir en logs de producción)
  console.log('Current config:', allConfig);
}
```

## 🔍 Schema de Configuración

### Variables Disponibles

El schema está definido en `config.schemas.ts`:

```typescript
export const ConfigSchema = z.object({
  // Application
  APP_PORT: z.coerce.number().int().positive().default(3000),
  APP_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_NAME: z.string().default('MyApp'),
  APP_VERSION: z.string().default('1.0.0'),

  // Database
  DATABASE_HOST: z.string().default('localhost'),
  DATABASE_PORT: z.coerce.number().int().positive().default(5432),
  DATABASE_USERNAME: z.string().optional(),
  DATABASE_PASSWORD: z.string().optional(),
  DATABASE_NAME: z.string().optional(),
  DATABASE_SSL: z.coerce.boolean().default(false),
  DATABASE_SYNCHRONIZE: z.coerce.boolean().default(false),

  // JWT
  JWT_SECRET: z.string().default('123456'),
  JWT_EXPIRES_IN: z.enum(['1h', '12h', '24h']).default('12h'),
  JWT_REFRESH_SECRET: z.string().optional(),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.coerce.number().int().min(0).default(0),

  // Email
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.coerce.number().int().positive().optional(),
  EMAIL_SECURE: z.coerce.boolean().default(false),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASS: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  // MongoDB
  MONGODB_URI: z.string().default('mongodb://localhost:27017/apptest'),
});
```

## 📁 Archivo .env

### Ejemplo .env

```bash
# Application
APP_PORT=3000
APP_ENV=development
APP_NAME=MyBackend
APP_VERSION=1.0.0

# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=secret
DATABASE_NAME=mydb
DATABASE_SSL=false
DATABASE_SYNCHRONIZE=false

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=12h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@myapp.com

# MongoDB
MONGODB_URI=mongodb://localhost:27017/mydb
```

### Ejemplo .env.local (para desarrollo local)

```bash
# Override solo las variables que necesites cambiar localmente
APP_PORT=3001
DATABASE_HOST=localhost
JWT_SECRET=local-dev-secret
```

## 🎨 Patrones de Uso

### Patrón 1: Configuración de Módulo Dinámico

```typescript
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigAppService],
      useFactory: (config: ConfigAppService) => ({
        type: 'postgres',
        host: config.get('DATABASE_HOST'),
        port: config.get('DATABASE_PORT'),
        username: config.get('DATABASE_USERNAME'),
        password: config.get('DATABASE_PASSWORD'),
        database: config.get('DATABASE_NAME'),
        ssl: config.get('DATABASE_SSL'),
        synchronize: config.get('DATABASE_SYNCHRONIZE'),
        autoLoadEntities: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
```

### Patrón 2: Configuración Condicional

```typescript
@Injectable()
export class EmailService {
  private transporter: any;

  constructor(
    private readonly config: ConfigAppService,
    private readonly logger: LoggerService,
  ) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    if (this.config.get('APP_ENV') === 'production') {
      // Configuración de producción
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
      // Configuración de desarrollo (mock)
      this.logger.warn('Email service running in development mode');
      this.transporter = null;
    }
  }
}
```

### Patrón 3: Feature Flags

```typescript
@Injectable()
export class FeatureService {
  constructor(private readonly config: ConfigAppService) {}

  isFeatureEnabled(feature: string): boolean {
    const env = this.config.get('APP_ENV');
    
    switch (feature) {
      case 'new-ui':
        return env !== 'production';
      case 'beta-features':
        return env === 'development';
      default:
        return true;
    }
  }
}
```

### Patrón 4: Configuración de Servicios Externos

```typescript
@Injectable()
export class PaymentService {
  private stripeClient: any;

  constructor(
    private readonly config: ConfigAppService,
    private readonly httpConnector: HttpConnectorService,
  ) {
    this.initializeStripe();
  }

  private initializeStripe() {
    const apiKey = this.config.get('STRIPE_API_KEY'); // Agregar al schema
    const environment = this.config.get('APP_ENV');
    
    this.stripeClient = new Stripe(apiKey, {
      apiVersion: '2023-10-16',
      typescript: true,
    });

    if (environment !== 'production') {
      // Usar test mode en desarrollo
      this.logger.log('Stripe initialized in test mode');
    }
  }
}
```

## ➕ Agregar Nueva Configuración

### 1. Actualizar el Schema

Edita `config.schemas.ts`:

```typescript
export const ConfigSchema = z.object({
  // ... configuraciones existentes
  
  // Nueva configuración
  STRIPE_API_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  AWS_REGION: z.string().default('us-east-1'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
});
```

### 2. Agregar al .env

```bash
# Stripe
STRIPE_API_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
```

### 3. Usar en tu Servicio

```typescript
@Injectable()
export class StripeService {
  constructor(private readonly config: ConfigAppService) {
    const apiKey = this.config.get('STRIPE_API_KEY');
    // El autocompletado ya funcionará automáticamente
  }
}
```

## 🧪 Testing

### Mock del ConfigAppService

```typescript
describe('UserService', () => {
  let service: UserService;
  let config: ConfigAppService;

  beforeEach(async () => {
    const mockConfig = {
      get: jest.fn((key: string) => {
        const mockValues = {
          APP_PORT: 3000,
          APP_ENV: 'test',
          DATABASE_HOST: 'localhost',
          JWT_SECRET: 'test-secret',
        };
        return mockValues[key];
      }),
      getAll: jest.fn(),
      has: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: ConfigAppService,
          useValue: mockConfig,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    config = module.get<ConfigAppService>(ConfigAppService);
  });

  it('should use config values', () => {
    const secret = config.get('JWT_SECRET');
    expect(secret).toBe('test-secret');
  });
});
```

### Testing con Variables de Entorno

```typescript
describe('ConfigAppService', () => {
  let service: ConfigAppService;

  beforeEach(() => {
    // Establecer variables de entorno para testing
    process.env.APP_PORT = '4000';
    process.env.APP_ENV = 'test';
    process.env.DATABASE_HOST = 'test-db';
  });

  afterEach(() => {
    // Limpiar variables de entorno
    delete process.env.APP_PORT;
    delete process.env.APP_ENV;
    delete process.env.DATABASE_HOST;
  });

  it('should validate and parse config', () => {
    const port = service.get('APP_PORT');
    expect(port).toBe(4000);
    expect(typeof port).toBe('number');
  });
});
```

## 📋 Best Practices

### ✅ DO

1. **Usa type-safe access**:
   ```typescript
   const port = this.config.get('APP_PORT'); // ✅ Type-safe
   ```

2. **Valida en el schema, no en el código**:
   ```typescript
   // ✅ En config.schemas.ts
   PORT: z.coerce.number().int().positive().min(1000).max(65535)
   ```

3. **Proporciona defaults sensibles**:
   ```typescript
   APP_PORT: z.coerce.number().default(3000),
   APP_ENV: z.enum(['development', 'production', 'test']).default('development'),
   ```

4. **Usa optional() para configuraciones no críticas**:
   ```typescript
   EMAIL_HOST: z.string().optional(),
   REDIS_PASSWORD: z.string().optional(),
   ```

5. **Documenta las variables de entorno**:
   ```typescript
   /**
    * Puerto en el que la aplicación escuchará.
    * @default 3000
    * @example 3000, 8080
    */
   APP_PORT: z.coerce.number().int().positive().default(3000),
   ```

### ❌ DON'T

1. **No uses process.env directamente**:
   ```typescript
   // ❌ Mal
   const port = process.env.APP_PORT;
   
   // ✅ Bien
   const port = this.config.get('APP_PORT');
   ```

2. **No hardcodees valores**:
   ```typescript
   // ❌ Mal
   const secret = 'my-secret-key';
   
   // ✅ Bien
   const secret = this.config.get('JWT_SECRET');
   ```

3. **No loguees secretos**:
   ```typescript
   // ❌ Mal
   this.logger.log('JWT Secret:', this.config.get('JWT_SECRET'));
   
   // ✅ Bien
   this.logger.log('JWT configured');
   ```

4. **No uses configuración sin validar**:
   ```typescript
   // ❌ Mal - no está en el schema
   const value = process.env.SOME_NEW_VAR;
   
   // ✅ Bien - agregar al schema primero
   SOME_NEW_VAR: z.string().default('default-value')
   ```

## 🔍 Troubleshooting

### Error: "Configuration validation failed"

**Problema**: La aplicación falla al iniciar con error de validación.

**Causa**: Una o más variables de entorno no cumplen con el schema.

**Solución**:
```bash
# Ver el mensaje de error específico
Configuration validation failed: Expected number, received nan at "APP_PORT"

# Corregir el .env
APP_PORT=3000  # Debe ser un número válido
```

### Variables de entorno no se cargan

**Problema**: Las variables del .env no se están leyendo.

**Solución**:
1. Verifica que el archivo se llame `.env` (no `.env.txt`)
2. Verifica que esté en la raíz del proyecto
3. Reinicia la aplicación después de cambiar el .env

### Type errors en configuración

**Problema**: TypeScript muestra errores al acceder a configuración.

**Solución**:
```typescript
// Asegúrate de que la key existe en el ConfigSchema
const value = this.config.get('NEW_VAR');
//                              ^^^^^^^ - debe estar en ConfigSchema
```

## 🔒 Seguridad

### Variables Sensibles

Nunca commiteees archivos `.env` con secretos reales:

```bash
# .gitignore
.env
.env.local
.env.*.local
```

### Producción

En producción, usa variables de entorno del sistema o servicios de secrets:

```bash
# Docker
docker run -e JWT_SECRET=$JWT_SECRET ...

# Kubernetes
env:
  - name: JWT_SECRET
    valueFrom:
      secretKeyRef:
        name: app-secrets
        key: jwt-secret

# AWS Elastic Beanstalk
eb setenv JWT_SECRET=...
```

## 🔗 Referencias

- **Servicios relacionados**:
  - [Auth Module](./auth-module.md) - Usa config para JWT
  - [Logger Service](./logger-service.md) - Puede usar config para niveles

- **Dependencias externas**:
  - [@nestjs/config](https://docs.nestjs.com/techniques/configuration)
  - [Zod](https://zod.dev/) - Schema validation

## 📚 Recursos Adicionales

- [NestJS Configuration](https://docs.nestjs.com/techniques/configuration)
- [Zod Documentation](https://zod.dev/)
- [12-Factor App Config](https://12factor.net/config)

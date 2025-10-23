# HTTP Connector Service

## 📝 Descripción

El `HttpConnectorService` es un wrapper sobre Axios que proporciona un cliente HTTP centralizado para comunicarse con servicios externos. Incluye manejo automático de errores, logging integrado, y configuración flexible por petición.

## 🎯 Propósito

- Centralizar las llamadas HTTP a servicios externos
- Proporcionar manejo consistente de errores HTTP
- Integrar logging automático de requests y respuestas
- Facilitar configuración de timeouts y headers
- Mantener una interfaz limpia y type-safe

## 🔧 Características

- ✅ Wrapper sobre Axios con API simplificada
- ✅ Manejo automático de errores con ErrorAppService
- ✅ Logging integrado de requests y errores
- ✅ Configuración global y por petición
- ✅ Timeout configurable
- ✅ Headers personalizables
- ✅ Type-safe con TypeScript generics
- ✅ Scope TRANSIENT para configuraciones independientes
- ✅ Soporte para todos los métodos HTTP (GET, POST, PUT, DELETE, PATCH)

## 📦 Ubicación

```
src/shared/http-conector/
└── http-conector.service.ts
```

## 🚀 Integración

### 1. Inyección de Dependencia

El servicio está disponible globalmente a través del `SharedModule`:

```typescript
import { Injectable } from '@nestjs/common';
import { HttpConnectorService } from '@shared/http-conector/http-conector.service';

@Injectable()
export class ExternalApiService {
  constructor(private readonly http: HttpConnectorService) {
    // Configurar la instancia para este servicio
    this.http.configureInstance({
      baseURL: 'https://api.external-service.com',
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
```

### 2. Configuración del Módulo

El servicio está disponible en el `SharedModule`:

```typescript
@Global()
@Module({
  providers: [
    LoggerService,
    HttpConnectorService,
    ErrorAppService,
  ],
  exports: [HttpConnectorService],
})
export class SharedModule {}
```

## 💻 Uso

### Métodos HTTP

#### GET Request

```typescript
@Injectable()
export class UserService {
  constructor(private readonly http: HttpConnectorService) {
    this.http.configureInstance({
      baseURL: 'https://api.users.com',
      timeout: 3000,
    });
  }

  async getUserById(id: string): Promise<UserDto> {
    return this.http.get<UserDto>(`/users/${id}`);
  }

  async getAllUsers(): Promise<UserDto[]> {
    return this.http.get<UserDto[]>('/users');
  }
}
```

#### POST Request

```typescript
async createUser(data: CreateUserDto): Promise<UserDto> {
  return this.http.post<CreateUserDto, UserDto>('/users', data);
}

async login(credentials: LoginDto): Promise<TokenDto> {
  return this.http.post<LoginDto, TokenDto>(
    '/auth/login',
    credentials,
  );
}
```

#### PUT Request

```typescript
async updateUser(id: string, data: UpdateUserDto): Promise<UserDto> {
  return this.http.put<UpdateUserDto, UserDto>(
    `/users/${id}`,
    data,
  );
}

async replaceUser(id: string, data: UserDto): Promise<UserDto> {
  return this.http.put<UserDto, UserDto>(`/users/${id}`, data);
}
```

#### PATCH Request

```typescript
async partialUpdateUser(
  id: string,
  data: Partial<UserDto>,
): Promise<UserDto> {
  return this.http.patch<Partial<UserDto>, UserDto>(
    `/users/${id}`,
    data,
  );
}
```

#### DELETE Request

```typescript
async deleteUser(id: string): Promise<void> {
  return this.http.delete<void>(`/users/${id}`);
}

async deleteUserWithResponse(id: string): Promise<DeleteResponseDto> {
  return this.http.delete<DeleteResponseDto>(`/users/${id}`);
}
```

## ⚙️ Configuración

### Configuración Global

Configura una vez para todas las peticiones del servicio:

```typescript
@Injectable()
export class PaymentService {
  constructor(private readonly http: HttpConnectorService) {
    this.http.configureInstance({
      baseURL: 'https://api.stripe.com',
      timeout: 10000,
      headers: {
        'Authorization': `Bearer ${process.env.STRIPE_KEY}`,
        'Content-Type': 'application/json',
        'Stripe-Version': '2023-10-16',
      },
    });
  }

  async createPayment(data: PaymentDto) {
    // Usa la configuración global
    return this.http.post<PaymentDto, PaymentResponseDto>(
      '/payments',
      data,
    );
  }
}
```

### Configuración por Petición

Override la configuración para peticiones específicas:

```typescript
async uploadFile(file: Buffer) {
  // Override headers solo para esta petición
  return this.http.post<Buffer, UploadResponseDto>(
    '/uploads',
    file,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 segundos para uploads
    },
  );
}

async quickHealthCheck() {
  // Timeout corto para health checks
  return this.http.get<HealthDto>('/health', {
    timeout: 1000,
  });
}
```

### Sin Configuración (URLs Completas)

```typescript
async fetchExternalData(url: string) {
  // No requiere baseURL configurada
  return this.http.get<ExternalDataDto>(
    'https://external-api.com/data',
  );
}
```

## 🎨 Patrones de Uso

### Patrón 1: Servicio para API Externa

```typescript
@Injectable()
export class GithubService {
  constructor(
    private readonly http: HttpConnectorService,
    private readonly config: ConfigAppService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(GithubService.name);

    const token = this.config.get('GITHUB_TOKEN');

    this.http.configureInstance({
      baseURL: 'https://api.github.com',
      timeout: 5000,
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });
  }

  async getRepository(owner: string, repo: string) {
    this.logger.log('Fetching repository', { owner, repo });

    return this.http.get<GithubRepoDto>(
      `/repos/${owner}/${repo}`,
    );
  }

  async createIssue(owner: string, repo: string, issue: CreateIssueDto) {
    this.logger.log('Creating issue', { owner, repo, title: issue.title });

    return this.http.post<CreateIssueDto, IssueDto>(
      `/repos/${owner}/${repo}/issues`,
      issue,
    );
  }

  async updateIssue(
    owner: string,
    repo: string,
    issueNumber: number,
    data: UpdateIssueDto,
  ) {
    return this.http.patch<UpdateIssueDto, IssueDto>(
      `/repos/${owner}/${repo}/issues/${issueNumber}`,
      data,
    );
  }
}
```

### Patrón 2: Múltiples Servicios Externos

```typescript
@Injectable()
export class WeatherService {
  private weatherApi: HttpConnectorService;
  private geocodingApi: HttpConnectorService;

  constructor(
    private readonly httpFactory: HttpConnectorService,
    private readonly config: ConfigAppService,
  ) {
    // Crear instancia para Weather API
    this.weatherApi = new HttpConnectorService(
      new LoggerService(),
      new ErrorAppService(),
    );
    this.weatherApi.configureInstance({
      baseURL: 'https://api.openweathermap.org/data/2.5',
      timeout: 3000,
    });

    // Crear instancia para Geocoding API
    this.geocodingApi = new HttpConnectorService(
      new LoggerService(),
      new ErrorAppService(),
    );
    this.geocodingApi.configureInstance({
      baseURL: 'https://api.opencagedata.com',
      timeout: 3000,
    });
  }

  async getCurrentWeather(city: string) {
    const apiKey = this.config.get('WEATHER_API_KEY');

    return this.weatherApi.get<WeatherDto>(
      `/weather?q=${city}&appid=${apiKey}`,
    );
  }

  async geocodeAddress(address: string) {
    const apiKey = this.config.get('GEOCODING_API_KEY');

    return this.geocodingApi.get<GeocodeDto>(
      `/geocode/v1/json?q=${address}&key=${apiKey}`,
    );
  }
}
```

### Patrón 3: Retry con Exponential Backoff

```typescript
@Injectable()
export class ResilientApiService {
  constructor(private readonly http: HttpConnectorService) {
    this.http.configureInstance({
      baseURL: 'https://api.example.com',
      timeout: 5000,
    });
  }

  async fetchDataWithRetry<T>(
    url: string,
    maxRetries = 3,
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await this.http.get<T>(url);
      } catch (error) {
        lastError = error;

        if (attempt < maxRetries - 1) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.pow(2, attempt) * 1000;
          await this.sleep(delay);
        }
      }
    }

    throw lastError;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Patrón 4: Request con Autenticación Dinámica

```typescript
@Injectable()
export class AuthenticatedApiService {
  constructor(
    private readonly http: HttpConnectorService,
    private readonly authService: AuthService,
  ) {
    this.http.configureInstance({
      baseURL: 'https://api.protected.com',
      timeout: 5000,
    });
  }

  async fetchProtectedData<T>(endpoint: string): Promise<T> {
    // Obtener token fresco antes de cada request
    const token = await this.authService.getAccessToken();

    return this.http.get<T>(endpoint, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  }

  async postProtectedData<D, R>(endpoint: string, data: D): Promise<R> {
    const token = await this.authService.getAccessToken();

    return this.http.post<D, R>(endpoint, data, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  }
}
```

### Patrón 5: Paginación

```typescript
@Injectable()
export class PaginatedApiService {
  constructor(private readonly http: HttpConnectorService) {
    this.http.configureInstance({
      baseURL: 'https://api.example.com',
    });
  }

  async getAllPages<T>(endpoint: string): Promise<T[]> {
    const allResults: T[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await this.http.get<PaginatedResponse<T>>(
        `${endpoint}?page=${page}&limit=100`,
      );

      allResults.push(...response.data);

      hasMore = response.hasNextPage;
      page++;
    }

    return allResults;
  }

  async *getAllPagesGenerator<T>(
    endpoint: string,
  ): AsyncGenerator<T[], void, unknown> {
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await this.http.get<PaginatedResponse<T>>(
        `${endpoint}?page=${page}&limit=100`,
      );

      yield response.data;

      hasMore = response.hasNextPage;
      page++;
    }
  }
}

interface PaginatedResponse<T> {
  data: T[];
  hasNextPage: boolean;
  totalPages: number;
}
```

### Patrón 6: Request con Cache

```typescript
@Injectable()
export class CachedApiService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos

  constructor(private readonly http: HttpConnectorService) {
    this.http.configureInstance({
      baseURL: 'https://api.example.com',
    });
  }

  async fetchWithCache<T>(url: string): Promise<T> {
    const cached = this.cache.get(url);

    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }

    const data = await this.http.get<T>(url);

    this.cache.set(url, {
      data,
      timestamp: Date.now(),
    });

    return data;
  }

  clearCache() {
    this.cache.clear();
  }
}
```

## 🔍 Manejo de Errores

### Errores Automáticos

El servicio automáticamente:
1. Captura errores de Axios
2. Logs el error con contexto
3. Lanza `EXTERNAL_SERVICE_ERROR` con detalles

```typescript
// Este código automáticamente maneja errores
try {
  const user = await this.http.get<UserDto>('/users/123');
} catch (error) {
  // Error ya está logged y transformado a ErrorApp
  // con código EXTERNAL_SERVICE_ERROR
  console.error(error.message); // "HTTP GET request failed with status 404"
  console.error(error.context); // { url: '/users/123', method: 'GET', status: 404 }
}
```

### Manejo Personalizado

```typescript
@Injectable()
export class CustomErrorHandlingService {
  constructor(
    private readonly http: HttpConnectorService,
    private readonly error: ErrorAppService,
    private readonly logger: LoggerService,
  ) {}

  async fetchUser(id: string): Promise<UserDto> {
    try {
      return await this.http.get<UserDto>(`/users/${id}`);
    } catch (error) {
      // El error ya fue logged por HttpConnectorService

      // Manejo específico por código de estado
      if (error.context?.status === 404) {
        this.error.notFound('User', { userId: id });
      }

      if (error.context?.status === 429) {
        this.logger.warn('Rate limit exceeded', { userId: id });
        // Retry después de un delay
        await this.sleep(1000);
        return this.fetchUser(id);
      }

      // Re-lanzar otros errores
      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

## 🧪 Testing

### Mock del HttpConnectorService

```typescript
describe('ExternalApiService', () => {
  let service: ExternalApiService;
  let http: HttpConnectorService;

  beforeEach(async () => {
    const mockHttp = {
      configureInstance: jest.fn(),
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        ExternalApiService,
        {
          provide: HttpConnectorService,
          useValue: mockHttp,
        },
      ],
    }).compile();

    service = module.get<ExternalApiService>(ExternalApiService);
    http = module.get<HttpConnectorService>(HttpConnectorService);
  });

  it('should fetch user', async () => {
    const mockUser = { id: '123', name: 'John' };
    jest.spyOn(http, 'get').mockResolvedValue(mockUser);

    const result = await service.getUser('123');

    expect(result).toEqual(mockUser);
    expect(http.get).toHaveBeenCalledWith('/users/123');
  });

  it('should create user', async () => {
    const createDto = { name: 'John', email: 'john@example.com' };
    const mockUser = { id: '123', ...createDto };

    jest.spyOn(http, 'post').mockResolvedValue(mockUser);

    const result = await service.createUser(createDto);

    expect(result).toEqual(mockUser);
    expect(http.post).toHaveBeenCalledWith('/users', createDto);
  });

  it('should handle errors', async () => {
    jest.spyOn(http, 'get').mockRejectedValue(
      new ErrorApp('EXTERNAL_SERVICE_ERROR', 'Service unavailable'),
    );

    await expect(service.getUser('123')).rejects.toThrow(ErrorApp);
  });
});
```

### Testing con Axios Mock Adapter

```typescript
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

describe('HttpConnectorService Integration', () => {
  let service: HttpConnectorService;
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(axios);
    service = new HttpConnectorService(
      new LoggerService(),
      new ErrorAppService(),
    );

    service.configureInstance({
      baseURL: 'https://api.test.com',
    });
  });

  afterEach(() => {
    mock.restore();
  });

  it('should perform GET request', async () => {
    const mockData = { id: 1, name: 'Test' };
    mock.onGet('/users/1').reply(200, mockData);

    const result = await service.get('/users/1');

    expect(result).toEqual(mockData);
  });

  it('should handle 404 errors', async () => {
    mock.onGet('/users/999').reply(404);

    await expect(service.get('/users/999')).rejects.toThrow();
  });
});
```

## 📋 Best Practices

### ✅ DO

1. **Configura una vez en el constructor**:
   ```typescript
   constructor(private readonly http: HttpConnectorService) {
     this.http.configureInstance({
       baseURL: 'https://api.example.com',
       timeout: 5000,
     });
   }
   ```

2. **Usa types genéricos para type-safety**:
   ```typescript
   const user = await this.http.get<UserDto>('/users/123');
   // user es de tipo UserDto
   ```

3. **Override configuración para casos especiales**:
   ```typescript
   // Upload con timeout largo
   await this.http.post('/upload', data, { timeout: 30000 });
   ```

4. **Log operaciones importantes**:
   ```typescript
   this.logger.log('Fetching external data', { endpoint });
   const data = await this.http.get(endpoint);
   this.logger.log('Data fetched successfully');
   ```

### ❌ DON'T

1. **No uses Axios directamente**:
   ```typescript
   // ❌ Mal
   import axios from 'axios';
   const response = await axios.get('https://api.com/data');
   
   // ✅ Bien
   const data = await this.http.get<DataDto>('/data');
   ```

2. **No hardcodees URLs o tokens**:
   ```typescript
   // ❌ Mal
   this.http.configureInstance({
     baseURL: 'https://api.example.com',
     headers: { 'Authorization': 'Bearer hardcoded-token' },
   });
   
   // ✅ Bien
   const token = this.config.get('API_TOKEN');
   this.http.configureInstance({
     baseURL: this.config.get('API_BASE_URL'),
     headers: { 'Authorization': `Bearer ${token}` },
   });
   ```

3. **No ignores errores**:
   ```typescript
   // ❌ Mal
   try {
     await this.http.get('/data');
   } catch (error) {
     // Ignorado
   }
   
   // ✅ Bien
   try {
     await this.http.get('/data');
   } catch (error) {
     this.logger.error(error);
     throw error; // o maneja apropiadamente
   }
   ```

## ⚙️ Configuración Avanzada

### Timeouts Personalizados

```typescript
// Timeout corto para health checks
await this.http.get('/health', { timeout: 1000 });

// Timeout largo para operaciones pesadas
await this.http.post('/process-large-file', data, { timeout: 60000 });
```

### Headers Dinámicos

```typescript
async fetchWithAuth(endpoint: string) {
  const token = await this.authService.getToken();
  
  return this.http.get(endpoint, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'X-Request-ID': uuid(),
      'X-Client-Version': '1.0.0',
    },
  });
}
```

## 🔗 Referencias

- **Servicios relacionados**:
  - [Logger Service](./logger-service.md) - Logging de requests
  - [Error Service](./error-service.md) - Manejo de errores HTTP
  - [Config Service](./config-service.md) - URLs y tokens

- **Dependencias externas**:
  - [Axios](https://axios-http.com/)
  - [Axios Interceptors](https://axios-http.com/docs/interceptors)

## 📚 Recursos Adicionales

- [Axios Documentation](https://axios-http.com/docs/intro)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [REST API Best Practices](https://restfulapi.net/)

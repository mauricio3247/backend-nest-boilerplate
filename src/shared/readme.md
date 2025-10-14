# Shared Module

## Objetivo
Módulo que contiene servicios de uso transversal en toda la aplicación.

## Error System
Sistema centralizado de manejo de errores con tracking y logging automático.

### Uso Básico

```typescript
constructor(private readonly errorService: ErrorAppService) {}

// Errores con métodos de conveniencia
this.errorService.notFound('User');
this.errorService.badRequest('Invalid input');
this.errorService.unauthorized('Token expired');
this.errorService.forbidden('Access denied');
this.errorService.conflict('Email already exists');
this.errorService.unprocessable('Validation failed');
this.errorService.internal('Database error');

// Con contexto para tracking
this.errorService.badRequest('Invalid email', {
  userId: '123',
  correlationId: 'req-abc',
  field: 'email'
});

// Capturar y re-lanzar con error original
try {
  await externalCall();
} catch (error) {
  this.errorService.internal(
    'External service failed', 
    { service: 'api' }, 
    error
  );
}

// Usar códigos de error específicos
this.errorService.throw('AUTH_TOKEN_EXPIRED', 'Your session has expired');
this.errorService.throw('VALIDATION_INVALID_EMAIL', 'Email format is invalid');
```

### Características

- **Tracking automático**: Cada error incluye timestamp, código, contexto y stack trace
- **Logging estructurado**: Logs en formato JSON con toda la información relevante
- **Códigos de error**: Códigos predefinidos para errores comunes
- **Context enrichment**: Agrega información adicional para debugging sin exponerla al cliente
- **Error original preservado**: Mantiene el error original para análisis completo

## Logger Service
Servicio de logging con contexto.

## Context Request Middleware
Middleware para manejar el contexto de las peticiones HTTP.
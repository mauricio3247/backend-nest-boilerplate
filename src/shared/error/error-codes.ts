import { HttpStatus } from '@nestjs/common';

export const ERROR_CODES = {
  // Generic
  GENERIC_INTERNAL_SERVER: [
    HttpStatus.INTERNAL_SERVER_ERROR,
    'INTERNAL_SERVER_ERROR',
  ] as const,
  GENERIC_BAD_REQUEST: [HttpStatus.BAD_REQUEST, 'BAD_REQUEST'] as const,
  GENERIC_UNAUTHORIZED: [HttpStatus.UNAUTHORIZED, 'UNAUTHORIZED'] as const,
  GENERIC_FORBIDDEN: [HttpStatus.FORBIDDEN, 'FORBIDDEN'] as const,
  GENERIC_CONFLICT: [HttpStatus.CONFLICT, 'CONFLICT'] as const,

  // Resources
  RESOURCE_NOT_FOUND: [HttpStatus.NOT_FOUND, 'RESOURCE_NOT_FOUND'] as const,
  RESOURCE_ALREADY_EXISTS: [
    HttpStatus.CONFLICT,
    'RESOURCE_ALREADY_EXISTS',
  ] as const,

  // Auth
  AUTH_INVALID_CREDENTIALS: [
    HttpStatus.UNAUTHORIZED,
    'INVALID_CREDENTIALS',
  ] as const,
  AUTH_TOKEN_EXPIRED: [HttpStatus.UNAUTHORIZED, 'TOKEN_EXPIRED'] as const,
  AUTH_INSUFFICIENT_PERMISSIONS: [
    HttpStatus.FORBIDDEN,
    'INSUFFICIENT_PERMISSIONS',
  ] as const,

  // Validation
  VALIDATION_FAILED: [
    HttpStatus.UNPROCESSABLE_ENTITY,
    'VALIDATION_FAILED',
  ] as const,

  // Database
  DATABASE_ERROR: [HttpStatus.INTERNAL_SERVER_ERROR, 'DATABASE_ERROR'] as const,

  // External
  EXTERNAL_SERVICE_ERROR: [
    HttpStatus.BAD_GATEWAY,
    'EXTERNAL_SERVICE_ERROR',
  ] as const,
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;

import { BadRequestException, HttpStatus, Injectable, UnauthorizedException, ForbiddenException, NotFoundException, ConflictException, UnprocessableEntityException, ServiceUnavailableException, InternalServerErrorException } from "@nestjs/common";
import { ERROR_CODES, ErrorCode } from "./error-codes";

export class ErrorApp extends Error {

  errorCode: ErrorCode;
  details?: any; // Detalles adicionales para logging, no expuestos en la respuesta
  readonly httpStatus: HttpStatus;
  constructor(errorCode: ErrorCode, message?: any, details?: any) {
    super(message);
    this.errorCode = errorCode;
    this.details = details;
    this.httpStatus = ERROR_CODES[errorCode][0] || HttpStatus.INTERNAL_SERVER_ERROR;
  }


  getErrorResponse () {
    const [status, code] = ERROR_CODES[this.errorCode];
    const message = this.message || this.getDefaultMessage(status);

    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return new BadRequestException({ status, code, message });
      case HttpStatus.UNAUTHORIZED:
        return new UnauthorizedException({ status, code, message });
      case HttpStatus.FORBIDDEN:
        return new ForbiddenException({ status, code, message });
      case HttpStatus.NOT_FOUND:
        return new NotFoundException({ status, code, message });
      case HttpStatus.CONFLICT:
        return new ConflictException({ status, code, message });
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return new UnprocessableEntityException({ status, code, message });
      case HttpStatus.TOO_MANY_REQUESTS:
        return new InternalServerErrorException({ status, code, message }); // NestJS no tiene TooManyRequestsException específica
      case HttpStatus.SERVICE_UNAVAILABLE:
        return new ServiceUnavailableException({ status, code, message });
      case HttpStatus.INTERNAL_SERVER_ERROR:
      default:
        return new InternalServerErrorException({ status, code, message });
    }
  }

  private getDefaultMessage(status: HttpStatus): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'Bad Request';
      case HttpStatus.UNAUTHORIZED:
        return 'Unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'Forbidden';
      case HttpStatus.NOT_FOUND:
        return 'Not Found';
      case HttpStatus.CONFLICT:
        return 'Conflict';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'Unprocessable Entity';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Too Many Requests';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'Service Unavailable';
      case HttpStatus.INTERNAL_SERVER_ERROR:
      default:
        return 'Internal Server Error';
    }
  }

}
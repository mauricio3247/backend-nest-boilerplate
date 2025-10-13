import { Injectable } from "@nestjs/common";
import { ErrorApp } from "./error-app";
import { ErrorCode } from "./error-codes";

@Injectable()
export class ErrorAppService {
  /**
   * Crea una instancia de ErrorApp con el código de error especificado.
   * @param errorCode El código de error predefinido.
   * @param message Mensaje opcional para el error.
   * @param details Detalles adicionales para logging (no expuestos en la respuesta).
   * @returns Instancia de ErrorApp.
   */
  createError(errorCode: ErrorCode, message?: string, details?: any): ErrorApp {
    return new ErrorApp(errorCode, message, details);
  }

  /**
   * Método para extender códigos de error si es necesario en el futuro.
   * Por ahora, usa los códigos predefinidos.
   */
  // addErrorCode(code: string, status: number, errorCode: string): void {
  //   // Implementación futura para extensibilidad
  // }
}
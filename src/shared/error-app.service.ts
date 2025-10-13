import { BadRequestException, HttpStatus, Injectable } from "@nestjs/common";
import { ERROR_CODES, ErrorCode } from "./constants/error-codes";


@Injectable()
export class ErrorAppService extends Error {

  errorCode: ErrorCode;

  constructor(errorCode: ErrorCode, message?: any ) {
    super(message);
    this.errorCode = errorCode;
  }


  getErrorResponse () {
    const [status, code] = ERROR_CODES[this.errorCode];

  }

}
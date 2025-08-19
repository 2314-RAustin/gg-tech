import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';
import DomainException from '@common/domain/exceptions/domain.exception';
import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';
import UnauthorizedAccessDomainException from '@common/domain/exceptions/unauthorized-access.exception';
import ValidationDomainException from '@common/domain/exceptions/validation.exception';

/**
 * Catches DomainExceptions and maps them to appropriate HTTP responses.
 */
@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exception.message;
    const name = exception.constructor.name;

    if (exception instanceof BusinessConflictDomainException) {
      status = HttpStatus.CONFLICT;
    } else if (exception instanceof ResourceNotFoundDomainException) {
      status = HttpStatus.NOT_FOUND;
    } else if (exception instanceof ValidationDomainException) {
      status = HttpStatus.BAD_REQUEST;
    } else if (exception instanceof UnauthorizedAccessDomainException) {
      status = HttpStatus.UNAUTHORIZED;
    } else if (exception instanceof InvalidOperationDomainException) {
      status = HttpStatus.FORBIDDEN;
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      name,
      message,
    });
  }
}

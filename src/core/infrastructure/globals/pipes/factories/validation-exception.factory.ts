import { BadRequestException, HttpException, Injectable, ValidationError } from '@nestjs/common';

import { ValidationErrorProcessor } from '@core/infrastructure/globals/pipes/processors/validation-error.processor';
import { IValidationExceptionFactory } from '@core/infrastructure/globals/pipes/types/validation.types';

/**
 * Default validation exception factory implementation
 */
@Injectable()
export class ValidationExceptionFactory implements IValidationExceptionFactory {
  constructor(private readonly errorProcessor: ValidationErrorProcessor) {}

  /**
   * Creates a BadRequestException with flattened validation errors
   * @param errors - Array of validation errors
   * @returns HttpException with formatted error message
   */
  createException(errors: ValidationError[]): HttpException {
    const flattenedErrors = this.errorProcessor.flattenValidationErrors(errors);
    return new BadRequestException({
      message: 'Validation failed',
      errors: flattenedErrors,
      statusCode: 400,
    });
  }
}

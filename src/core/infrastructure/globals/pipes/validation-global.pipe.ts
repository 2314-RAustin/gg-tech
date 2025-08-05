import { Injectable, ValidationError, ValidationPipe, ValidationPipeOptions } from '@nestjs/common';

import { ValidationExceptionFactory } from '@core/infrastructure/globals/pipes/factories/validation-exception.factory';
import { ValidationErrorProcessor } from '@core/infrastructure/globals/pipes/processors/validation-error.processor';
import {
  IGlobalValidationPipeConfig,
  IValidationExceptionFactory,
} from '@core/infrastructure/globals/pipes/types/validation.types';

/**
 * Global validation pipe with enhanced error handling and customization options
 *
 * This pipe extends NestJS ValidationPipe to provide:
 * - Consistent error message formatting
 * - Nested object validation support
 * - Configurable validation options
 * - Extensible error processing
 */
@Injectable()
export class ValidationGlobalPipe extends ValidationPipe {
  private static readonly DEFAULT_CONFIG: Required<IGlobalValidationPipeConfig> = {
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    enableDebugMessages: false,
    disableErrorMessages: false,
  };

  constructor(
    private readonly validationExceptionFactory: IValidationExceptionFactory = new ValidationExceptionFactory(
      new ValidationErrorProcessor(),
    ),
    config: IGlobalValidationPipeConfig = {},
  ) {
    super(ValidationGlobalPipe.buildValidationPipeOptions(config, validationExceptionFactory));
  }

  /**
   * Builds validation pipe options with the provided configuration and exception factory
   */
  private static buildValidationPipeOptions(
    config: IGlobalValidationPipeConfig,
    validationExceptionFactory: IValidationExceptionFactory,
  ): ValidationPipeOptions {
    const mergedConfig = { ...ValidationGlobalPipe.DEFAULT_CONFIG, ...config };

    return {
      transform: mergedConfig.transform,
      whitelist: mergedConfig.whitelist,
      forbidNonWhitelisted: mergedConfig.forbidNonWhitelisted,
      enableDebugMessages: mergedConfig.enableDebugMessages,
      disableErrorMessages: mergedConfig.disableErrorMessages,
      exceptionFactory: (errors: ValidationError[]) =>
        validationExceptionFactory.createException(errors),
    };
  }
}

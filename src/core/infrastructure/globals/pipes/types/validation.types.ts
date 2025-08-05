import { HttpException, ValidationError } from '@nestjs/common';

/**
 * Interface representing a flattened validation error
 */
export interface IFlattenedValidationError {
  readonly field: string;
  readonly constraints: Record<string, string>;
}

/**
 * Interface for validation error processors
 */
export interface IValidationErrorProcessor {
  flattenValidationErrors(
    errors: ValidationError[],
    parentPath?: string,
  ): IFlattenedValidationError[];
}

/**
 * Interface for validation exception factories
 */
export interface IValidationExceptionFactory {
  createException(errors: ValidationError[]): HttpException;
}

/**
 * Configuration interface for the global validation pipe
 */
export interface IGlobalValidationPipeConfig {
  readonly transform?: boolean;
  readonly whitelist?: boolean;
  readonly forbidNonWhitelisted?: boolean;
  readonly enableDebugMessages?: boolean;
  readonly disableErrorMessages?: boolean;
}

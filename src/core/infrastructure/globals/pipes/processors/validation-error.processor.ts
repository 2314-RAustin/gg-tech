import { Injectable, ValidationError } from '@nestjs/common';

import {
  IFlattenedValidationError,
  IValidationErrorProcessor,
} from '@core/infrastructure/globals/pipes/types/validation.types';

/**
 * Default validation error processor implementation
 */
@Injectable()
export class ValidationErrorProcessor implements IValidationErrorProcessor {
  /**
   * Recursively flattens nested validation errors into a flat structure
   * @param errors - Array of validation errors to flatten
   * @param parentPath - Parent path for nested properties
   * @returns Array of flattened validation errors
   */
  flattenValidationErrors(errors: ValidationError[], parentPath = ''): IFlattenedValidationError[] {
    if (!Array.isArray(errors) || errors.length === 0) {
      return [];
    }

    return errors.reduce<IFlattenedValidationError[]>((accumulator, error) => {
      const propertyPath = this.buildPropertyPath(parentPath, error.property);

      // Add current level constraints if they exist
      if (this.hasConstraints(error)) {
        accumulator.push(this.createFlattenedError(propertyPath, error.constraints!));
      }

      // Recursively process nested errors
      if (this.hasNestedErrors(error)) {
        const nestedErrors = this.flattenValidationErrors(error.children!, propertyPath);
        accumulator.push(...nestedErrors);
      }

      return accumulator;
    }, []);
  }

  /**
   * Builds the complete property path for nested objects
   */
  private buildPropertyPath(parentPath: string, property: string): string {
    return parentPath ? `${parentPath}.${property}` : property;
  }

  /**
   * Checks if the error has constraints
   */
  private hasConstraints(error: ValidationError): boolean {
    return Boolean(error.constraints && Object.keys(error.constraints).length > 0);
  }

  /**
   * Checks if the error has nested validation errors
   */
  private hasNestedErrors(error: ValidationError): boolean {
    return Boolean(error.children && error.children.length > 0);
  }

  /**
   * Creates a flattened error object
   */
  private createFlattenedError(
    field: string,
    constraints: Record<string, string>,
  ): IFlattenedValidationError {
    return {
      field,
      constraints,
    };
  }
}

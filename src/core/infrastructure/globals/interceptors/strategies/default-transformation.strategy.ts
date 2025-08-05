import { ExecutionContext, Injectable } from '@nestjs/common';

import {
  IApiResponse,
  IResponseMetadata,
  IResponseTransformationStrategy,
} from '@core/infrastructure/globals/interceptors/types/transform.types';

/**
 * Default response transformation strategy
 * Handles standard cases like undefined, null, and successful responses
 */
@Injectable()
export class DefaultResponseTransformationStrategy<T>
  implements IResponseTransformationStrategy<T>
{
  /**
   * Determines if the data should be transformed
   * @param _data - Response data (unused in default strategy)
   * @param _context - Execution context (unused in default strategy)
   * @returns True if data should be transformed
   */
  shouldTransform(_data: T, _context: ExecutionContext): boolean {
    // Always transform unless it's a special case handled in transform method
    return true;
  }

  /**
   * Transforms the response data into standardized format
   * @param data - Response data
   * @param metadata - Response metadata
   * @returns Transformed response or undefined for special cases
   */
  transform(data: T, metadata: IResponseMetadata): IApiResponse<T> | undefined {
    // Handle undefined data (No Content)
    if (data === undefined) {
      this.setResponseStatus(metadata, 204);
      return undefined;
    }

    // Handle null data (Not Found)
    if (data === null) {
      this.setResponseStatus(metadata, 404);
      return undefined;
    }

    // Transform successful response
    return this.createSuccessResponse(data, metadata);
  }

  /**
   * Creates a successful response object
   */
  private createSuccessResponse(data: T, metadata: IResponseMetadata): IApiResponse<T> {
    return {
      statusCode: metadata.statusCode,
      errors: {},
      data,
      timestamp: metadata.timestamp,
      path: metadata.path,
    };
  }

  /**
   * Sets the response status code (placeholder - would need actual response object)
   */
  private setResponseStatus(_metadata: IResponseMetadata, _statusCode: number): void {
    // In a real implementation, we would need access to the actual response object
    // This is a placeholder to show the intent
    // The actual status setting would be handled by the interceptor with access to the response
  }
}

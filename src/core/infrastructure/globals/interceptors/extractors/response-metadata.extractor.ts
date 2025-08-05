import { ExecutionContext, Injectable } from '@nestjs/common';

import {
  IResponseMetadata,
  IResponseMetadataExtractor,
} from '@core/infrastructure/globals/interceptors/types/transform.types';

/**
 * Default implementation for extracting response metadata from execution context
 */
@Injectable()
export class ResponseMetadataExtractor implements IResponseMetadataExtractor {
  /**
   * Extracts metadata from the execution context
   * @param context - NestJS execution context
   * @returns Response metadata object
   */
  extractMetadata(context: ExecutionContext): IResponseMetadata {
    const httpContext = context.switchToHttp();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const response = httpContext.getResponse();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request = httpContext.getRequest();

    return {
      statusCode: this.getStatusCode(response),
      path: this.getRequestPath(request),
      timestamp: this.getCurrentTimestamp(),
    };
  }

  /**
   * Gets the HTTP status code from the response object
   */
  private getStatusCode(response: unknown): number {
    if (typeof response === 'object' && response !== null && 'statusCode' in response) {
      const statusCode = (response as { statusCode: unknown }).statusCode;
      return typeof statusCode === 'number' ? statusCode : 200;
    }
    return 200;
  }

  /**
   * Gets the request path from the request object
   */
  private getRequestPath(request: unknown): string {
    if (typeof request === 'object' && request !== null && 'url' in request) {
      const url = (request as { url: unknown }).url;
      return typeof url === 'string' ? url : '';
    }
    return '';
  }

  /**
   * Gets the current timestamp in ISO format
   */
  private getCurrentTimestamp(): string {
    return new Date().toISOString();
  }
}

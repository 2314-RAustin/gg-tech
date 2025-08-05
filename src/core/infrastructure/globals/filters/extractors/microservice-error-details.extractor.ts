import { RpcException } from '@nestjs/microservices';

import {
  IErrorDetails,
  IErrorDetailsExtractor,
  IGlobalMicroserviceFilterConfig,
  IMicroserviceContext,
} from '@core/infrastructure/globals/filters/types/microservice-filter.types';

/**
 * Default implementation for extracting error details from RPC exceptions
 *
 * This extractor follows SOLID principles by having a single responsibility
 * for processing and structuring error information from RPC exceptions.
 */
export class MicroserviceErrorDetailsExtractor
  implements IErrorDetailsExtractor
{
  /**
   * Extracts structured error details from an RPC exception
   *
   * @param exception - The RPC exception to process
   * @param context - Microservice context information
   * @param config - Filter configuration options
   * @returns Structured error details
   */
  extractErrorDetails(
    exception: RpcException,
    context: IMicroserviceContext,
    config: IGlobalMicroserviceFilterConfig,
  ): IErrorDetails {
    const error = exception.getError();
    const timestamp = new Date().toISOString();
    const errorId = this.generateErrorId();

    // Extract basic error information
    const message = this.extractMessage(error, config);
    const name = this.extractName(error);
    const status = this.extractStatus(error);
    const stack = this.extractStack(error, config);
    const metadata = this.extractMetadata(error, context, config);

    return {
      message,
      name,
      status,
      stack,
      metadata,
      timestamp,
      errorId,
    };
  }

  /**
   * Extracts the error message with optional sanitization
   */
  private extractMessage(
    error: unknown,
    config: IGlobalMicroserviceFilterConfig,
  ): string {
    let message = 'Internal Server Error';

    try {
      if (typeof error === 'string') {
        message = error;
      } else if (typeof error === 'object' && error !== null) {
        const errorObj = error as Record<string, unknown>;
        if (typeof errorObj.message === 'string') {
          message = errorObj.message;
        }
      }

      // Sanitize message if configured
      if (config.sanitizeErrorMessages) {
        message = this.sanitizeMessage(message);
      }

      return message;
    } catch {
      return 'Internal Server Error';
    }
  }

  /**
   * Extracts the error name/type
   */
  private extractName(error: unknown): string {
    try {
      if (typeof error === 'object' && error !== null) {
        const errorObj = error as Record<string, unknown>;

        if (typeof errorObj.name === 'string') {
          return errorObj.name;
        }

        // Try to get constructor name
        if (
          errorObj.constructor &&
          typeof errorObj.constructor.name === 'string'
        ) {
          return errorObj.constructor.name;
        }
      }

      return 'RpcException';
    } catch {
      return 'RpcException';
    }
  }

  /**
   * Extracts the error status code
   */
  private extractStatus(error: unknown): number {
    try {
      if (typeof error === 'object' && error !== null) {
        const errorObj = error as Record<string, unknown>;

        // Try different status field names
        const statusFields = ['status', 'statusCode', 'code'];
        for (const field of statusFields) {
          if (field in errorObj && typeof errorObj[field] === 'number') {
            return errorObj[field];
          }
        }
      }

      return 500;
    } catch {
      return 500;
    }
  }

  /**
   * Extracts the stack trace with optional length limits
   */
  private extractStack(
    error: unknown,
    config: IGlobalMicroserviceFilterConfig,
  ): string | undefined {
    if (!config.includeStackTrace) {
      return undefined;
    }

    try {
      let stack: string | undefined;

      if (typeof error === 'object' && error !== null) {
        const errorObj = error as Record<string, unknown>;
        if (typeof errorObj.stack === 'string') {
          stack = errorObj.stack;
        }
      }

      if (
        stack &&
        config.maxStackTraceLength &&
        stack.length > config.maxStackTraceLength
      ) {
        stack =
          stack.substring(0, config.maxStackTraceLength) + '... (truncated)';
      }

      return stack;
    } catch {
      return undefined;
    }
  }

  /**
   * Extracts additional metadata from the error and context
   */
  private extractMetadata(
    error: unknown,
    context: IMicroserviceContext,
    config: IGlobalMicroserviceFilterConfig,
  ): Record<string, unknown> | undefined {
    if (!config.enableDetailedLogging && !config.enableDebugMode) {
      return undefined;
    }

    try {
      const metadata: Record<string, unknown> = {};

      // Add context information if debug mode is enabled
      if (config.enableDebugMode) {
        metadata.context = {
          pattern: context.pattern,
          transport: context.transport,
          hasData: context.data !== undefined,
          metadataKeys: Object.keys(context.metadata || {}),
        };
      }

      // Add error details if detailed logging is enabled
      if (
        config.enableDetailedLogging &&
        typeof error === 'object' &&
        error !== null
      ) {
        const errorObj = error as Record<string, unknown>;
        const additionalFields: Record<string, unknown> = {};

        // Extract all non-standard error fields
        const standardFields = [
          'message',
          'name',
          'status',
          'statusCode',
          'code',
          'stack',
        ];
        Object.keys(errorObj).forEach((key) => {
          if (!standardFields.includes(key)) {
            additionalFields[key] = errorObj[key];
          }
        });

        if (Object.keys(additionalFields).length > 0) {
          metadata.additionalErrorFields = additionalFields;
        }
      }

      return Object.keys(metadata).length > 0 ? metadata : undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Sanitizes error messages by removing sensitive information
   */
  private sanitizeMessage(message: string): string {
    // Basic sanitization - remove potential file paths and SQL
    return message
      .replace(/\/[^\s]+\.(js|ts|json)/g, '[FILE_PATH]')
      .replace(/SELECT.*FROM.*WHERE/gi, '[SQL_QUERY]')
      .replace(/INSERT.*INTO.*VALUES/gi, '[SQL_QUERY]')
      .replace(/UPDATE.*SET.*WHERE/gi, '[SQL_QUERY]')
      .replace(/DELETE.*FROM.*WHERE/gi, '[SQL_QUERY]');
  }

  /**
   * Generates a simple error ID for tracking
   */
  private generateErrorId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `rpc_${timestamp}_${random}`;
  }
}

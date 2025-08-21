import { HttpException } from '@nestjs/common';

import {
  IErrorDetailsExtractor,
  IErrorDetails,
  IHttpContext,
  IGlobalHttpFilterConfig,
} from '@core/infrastructure/globals/filters/types/http-filter.types';

/**
 * Default implementation for extracting error details from HTTP exceptions
 *
 * This class follows the Single Responsibility Principle by only handling
 * the extraction and processing of error details from HttpException objects.
 */
export class HttpErrorDetailsExtractor implements IErrorDetailsExtractor {
  /**
   * Default configuration values for error details extraction
   */
  private static readonly DEFAULT_CONFIG: Required<IGlobalHttpFilterConfig> = {
    includeStackTrace: false,
    enableDetailedLogging: true,
    customErrorFields: {},
    sanitizeErrorMessages: false,
    maxStackTraceLength: 1000,
    enableDebugMode: false,
  };

  /**
   * Extracts detailed error information from an HTTP exception
   *
   * @param exception - The HTTP exception to extract details from
   * @param context - The HTTP context information
   * @param config - Configuration for error details extraction
   * @returns Structured error details
   */
  extractErrorDetails(
    exception: HttpException,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): IErrorDetails {
    const mergedConfig = this.mergeConfig(config);
    const exceptionResponse = this.getExceptionResponse(exception);

    return {
      message: this.extractMessage(exceptionResponse, mergedConfig),
      errors: this.extractErrors(exceptionResponse),
      name: this.extractErrorName(exceptionResponse, exception),
      status: this.extractStatusCode(exception),
      stack: this.extractStackTrace(exception, mergedConfig),
      timestamp: this.generateTimestamp(),
      path: context.url,
    };
  }

  /**
   * Merges provided configuration with default values
   */
  private mergeConfig(config: IGlobalHttpFilterConfig): Required<IGlobalHttpFilterConfig> {
    return {
      ...HttpErrorDetailsExtractor.DEFAULT_CONFIG,
      ...config,
      customErrorFields: {
        ...HttpErrorDetailsExtractor.DEFAULT_CONFIG.customErrorFields,
        ...config.customErrorFields,
      },
    };
  }

  /**
   * Safely extracts the exception response
   */
  private getExceptionResponse(exception: HttpException): Record<string, unknown> {
    try {
      const response = exception.getResponse();
      return typeof response === 'object' && response !== null
        ? (response as Record<string, unknown>)
        : { message: response };
    } catch {
      return { message: 'Internal Server Error' };
    }
  }

  /**
   * Extracts the error message with optional sanitization
   */
  private extractMessage(
    exceptionResponse: Record<string, unknown>,
    config: Required<IGlobalHttpFilterConfig>,
  ): string {
    const message = this.getMessageFromResponse(exceptionResponse);

    if (config.sanitizeErrorMessages) {
      return this.sanitizeMessage(message);
    }

    return message;
  }

  /**
   * Gets the message from the exception response
   */
  private getMessageFromResponse(response: Record<string, unknown>): string {
    if (typeof response.message === 'string') {
      return response.message;
    }

    if (Array.isArray(response.message)) {
      return response.message.join(', ');
    }

    return 'Internal Server Error';
  }

  private extractErrors(exceptionResponse: Record<string, unknown>): Record<string, unknown> {
    if (typeof exceptionResponse.errors === 'object' && exceptionResponse.errors !== null) {
      return exceptionResponse.errors as Record<string, unknown>;
    }

    return {};
  }

  /**
   * Sanitizes error messages by removing sensitive information
   */
  private sanitizeMessage(message: string): string {
    // Remove file paths, stack traces, and other sensitive information
    return message
      .replace(/\/[^\s]+/g, '[PATH_REMOVED]')
      .replace(/at\s+[^\n]+/g, '[STACK_REMOVED]')
      .replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '[IP_REMOVED]');
  }

  /**
   * Extracts the error name from the response or exception
   */
  private extractErrorName(
    exceptionResponse: Record<string, unknown>,
    exception: HttpException,
  ): string {
    if (typeof exceptionResponse.error === 'string') {
      return exceptionResponse.error;
    }

    return exception.name || 'HttpException';
  }

  /**
   * Extracts the HTTP status code from the exception
   */
  private extractStatusCode(exception: HttpException): number {
    try {
      return exception.getStatus();
    } catch {
      return 500; // Internal Server Error as fallback
    }
  }

  /**
   * Extracts and processes the stack trace
   */
  private extractStackTrace(
    exception: HttpException,
    config: Required<IGlobalHttpFilterConfig>,
  ): string | undefined {
    if (!config.includeStackTrace) {
      return undefined;
    }

    const stack = exception.stack;
    if (!stack) {
      return undefined;
    }

    if (config.maxStackTraceLength > 0 && stack.length > config.maxStackTraceLength) {
      return stack.substring(0, config.maxStackTraceLength) + '... [TRUNCATED]';
    }

    return stack;
  }

  /**
   * Generates an ISO timestamp for the error
   */
  private generateTimestamp(): string {
    return new Date().toISOString();
  }
}

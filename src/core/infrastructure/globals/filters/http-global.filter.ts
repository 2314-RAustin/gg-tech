import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';

import { HttpContextExtractor } from '@core/infrastructure/globals/filters/extractors/http-context.extractor';
import { HttpErrorDetailsExtractor } from '@core/infrastructure/globals/filters/extractors/http-error-details.extractor';
import { DefaultHttpErrorResponseFormatter } from '@core/infrastructure/globals/filters/formatters/http-error-response.formatter';
import { DefaultHttpErrorLogger } from '@core/infrastructure/globals/filters/loggers/http-error.logger';
import {
  IGlobalHttpFilterConfig,
  IHttpContextExtractor,
  IErrorDetailsExtractor,
  IErrorResponseFormatter,
  IErrorLogger,
} from '@core/infrastructure/globals/filters/types/http-filter.types';

// Global HTTP exception filter

/**
 * Global HTTP exception filter with enhanced error handling and processing
 *
 * This refactored filter follows SOLID design principles and clean code practices:
 * - Single Responsibility: Each component has a single, well-defined purpose
 * - Open/Closed: Extensible through dependency injection of strategies
 * - Liskov Substitution: All implementations follow their respective interfaces
 * - Interface Segregation: Small, focused interfaces for each responsibility
 * - Dependency Inversion: Depends on abstractions rather than concrete implementations
 *
 * @implements {ExceptionFilter}
 */
@Catch(HttpException)
export class HttpGlobalFilter implements ExceptionFilter {
  /**
   * Default configuration for the HTTP filter
   */
  private static readonly DEFAULT_CONFIG: IGlobalHttpFilterConfig = {
    includeStackTrace: false,
    enableDetailedLogging: true,
    customErrorFields: {},
    sanitizeErrorMessages: false,
    maxStackTraceLength: 1000,
    enableDebugMode: false,
  };

  /**
   * Logger instance for fallback error logging
   */
  private readonly logger = new Logger(HttpGlobalFilter.name);

  /**
   * Merged configuration with defaults
   */
  private readonly mergedConfig: IGlobalHttpFilterConfig;

  /**
   * Creates a new HTTP global filter with configurable dependencies
   *
   * @param contextExtractor - Strategy for extracting HTTP context information
   * @param errorDetailsExtractor - Strategy for extracting error details
   * @param responseFormatter - Strategy for formatting error responses
   * @param errorLogger - Strategy for logging errors
   * @param config - Configuration options for the filter
   */
  constructor(
    private readonly contextExtractor: IHttpContextExtractor = new HttpContextExtractor(),
    private readonly errorDetailsExtractor: IErrorDetailsExtractor = new HttpErrorDetailsExtractor(),
    private readonly responseFormatter: IErrorResponseFormatter = new DefaultHttpErrorResponseFormatter(),
    private readonly errorLogger: IErrorLogger = new DefaultHttpErrorLogger(),
    config: IGlobalHttpFilterConfig = {},
  ) {
    this.mergedConfig = this.mergeWithDefaults(config);
  }

  /**
   * Catches and processes HTTP exceptions
   *
   * @param exception - The HTTP exception that was thrown
   * @param host - The arguments host containing the execution context
   * @returns Observable that emits the formatted error response
   */
  catch(exception: HttpException, host: ArgumentsHost): void {
    try {
      // Extract HTTP context information
      const context = this.contextExtractor.extractContext(host);

      // Extract detailed error information
      const errorDetails = this.errorDetailsExtractor.extractErrorDetails(
        exception,
        context,
        this.mergedConfig,
      );

      // Log the error with configured detail level
      this.errorLogger.logError(exception, errorDetails, context, this.mergedConfig);

      // Format the error response
      const errorResponse = this.responseFormatter.formatErrorResponse(
        errorDetails,
        context,
        this.mergedConfig,
      );

      // Write HTTP response directly to avoid open handles/timeouts
      const http = host.switchToHttp();
      const res = http.getResponse<Response>();
      const status = errorDetails.status ?? exception.getStatus?.() ?? 500;
      if (res && typeof res.status === 'function' && typeof res.json === 'function') {
        res.status(status).json(errorResponse);
        return;
      }
      // Fallback: if response is not available, log and swallow
      this.logger.error('HTTP response object not available in HttpGlobalFilter');
      return;
    } catch (processingError) {
      // Fallback error handling if any processing step fails
      this.handleProcessingError(exception, processingError, host);
      return;
    }
  }

  /**
   * Merges provided configuration with default values
   */
  private mergeWithDefaults(config: IGlobalHttpFilterConfig): IGlobalHttpFilterConfig {
    return {
      ...HttpGlobalFilter.DEFAULT_CONFIG,
      ...config,
      customErrorFields: {
        ...HttpGlobalFilter.DEFAULT_CONFIG.customErrorFields,
        ...config.customErrorFields,
      },
    };
  }

  /**
   * Handles errors that occur during error processing (fallback mechanism)
   */
  private handleProcessingError(
    originalException: HttpException,
    processingError: unknown,
    host: ArgumentsHost,
  ): void {
    // Create a minimal error response when processing fails
    const fallbackResponse = {
      error: {
        message: 'Internal Server Error',
        name: 'HttpException',
        status: originalException.getStatus?.() || 500,
        timestamp: new Date().toISOString(),
      },
    };

    // Log the processing error for debugging
    this.logger.error('Error processing HTTP exception:', processingError);
    this.logger.error('Original exception:', originalException);
    const http = host.switchToHttp();
    const res = http.getResponse<Response>();
    if (res && typeof res.status === 'function' && typeof res.json === 'function') {
      res.status(fallbackResponse.error.status).json(fallbackResponse);
      return;
    }
    // If for some reason we cannot write the response, at least log it
    this.logger.error('Unable to write fallback HTTP error response.');
  }
}

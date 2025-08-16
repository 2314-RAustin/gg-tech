import { Catch, ArgumentsHost, Logger, RpcExceptionFilter } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';

import { MicroserviceContextExtractor } from '@core/infrastructure/globals/filters/extractors/microservice-context.extractor';
import { MicroserviceErrorDetailsExtractor } from '@core/infrastructure/globals/filters/extractors/microservice-error-details.extractor';
import { DefaultMicroserviceErrorResponseFormatter } from '@core/infrastructure/globals/filters/formatters/microservice-error-response.formatter';
import { DefaultMicroserviceErrorLogger } from '@core/infrastructure/globals/filters/loggers/microservice-error.logger';
import {
  IGlobalMicroserviceFilterConfig,
  IMicroserviceContextExtractor,
  IErrorDetailsExtractor,
  IErrorResponseFormatter,
  IErrorLogger,
} from '@core/infrastructure/globals/filters/types/microservice-filter.types';

//TODO: Handle domain exceptions

/**
 * Global microservice exception filter with enhanced error handling and processing
 *
 * This refactored filter follows SOLID design principles and clean code practices:
 * - Single Responsibility: Each component has a single, well-defined purpose
 * - Open/Closed: Extensible through dependency injection of strategies
 * - Liskov Substitution: All implementations follow their respective interfaces
 * - Interface Segregation: Small, focused interfaces for each responsibility
 * - Dependency Inversion: Depends on abstractions rather than concrete implementations
 *
 * @implements {RpcExceptionFilter}
 */
@Catch(RpcException)
export class MicroserviceGlobalFilter implements RpcExceptionFilter<RpcException> {
  /**
   * Default configuration for the microservice filter
   */
  private static readonly DEFAULT_CONFIG: IGlobalMicroserviceFilterConfig = {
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
  private readonly logger = new Logger(MicroserviceGlobalFilter.name);

  /**
   * Merged configuration with defaults
   */
  private readonly mergedConfig: IGlobalMicroserviceFilterConfig;

  /**
   * Creates a new microservice global filter with configurable dependencies
   *
   * @param contextExtractor - Strategy for extracting microservice context information
   * @param errorDetailsExtractor - Strategy for extracting error details
   * @param responseFormatter - Strategy for formatting error responses
   * @param errorLogger - Strategy for logging errors
   * @param config - Configuration options for the filter
   */
  constructor(
    private readonly contextExtractor: IMicroserviceContextExtractor = new MicroserviceContextExtractor(),
    private readonly errorDetailsExtractor: IErrorDetailsExtractor = new MicroserviceErrorDetailsExtractor(),
    private readonly responseFormatter: IErrorResponseFormatter = new DefaultMicroserviceErrorResponseFormatter(),
    private readonly errorLogger: IErrorLogger = new DefaultMicroserviceErrorLogger(),
    config: IGlobalMicroserviceFilterConfig = {},
  ) {
    this.mergedConfig = this.mergeWithDefaults(config);
  }

  /**
   * Catches and processes RPC exceptions
   *
   * @param exception - The RPC exception that was thrown
   * @param host - The arguments host containing the execution context
   * @returns Observable that emits the formatted error response
   */
  catch(exception: RpcException, host: ArgumentsHost): Observable<never> {
    try {
      // Extract microservice context information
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

      return throwError(() => errorResponse);
    } catch (processingError) {
      // Fallback error handling if any processing step fails
      return this.handleProcessingError(exception, processingError);
    }
  }

  /**
   * Merges provided configuration with default values
   */
  private mergeWithDefaults(
    config: IGlobalMicroserviceFilterConfig,
  ): IGlobalMicroserviceFilterConfig {
    return {
      ...MicroserviceGlobalFilter.DEFAULT_CONFIG,
      ...config,
      customErrorFields: {
        ...MicroserviceGlobalFilter.DEFAULT_CONFIG.customErrorFields,
        ...config.customErrorFields,
      },
    };
  }

  /**
   * Handles errors that occur during error processing (fallback mechanism)
   */
  private handleProcessingError(
    originalException: RpcException,
    processingError: unknown,
  ): Observable<never> {
    // Create a minimal error response when processing fails
    const fallbackResponse = {
      error: {
        message: 'Internal Server Error',
        name: 'RpcException',
        status: 500,
        timestamp: new Date().toISOString(),
        errorId: `fallback_${Date.now()}`,
      },
    };

    // Log the processing error for debugging
    this.logger.error('Error processing RPC exception:', processingError);
    this.logger.error('Original exception:', originalException);

    return throwError(() => fallbackResponse);
  }
}

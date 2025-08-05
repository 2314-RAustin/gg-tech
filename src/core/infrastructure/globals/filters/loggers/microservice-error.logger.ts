import { Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

import {
  IErrorDetails,
  IErrorLogger,
  IGlobalMicroserviceFilterConfig,
  IMicroserviceContext,
} from '@core/infrastructure/globals/filters/types/microservice-filter.types';

/**
 * Default implementation for logging microservice errors
 *
 * This logger follows the Single Responsibility Principle by focusing
 * solely on logging error information with configurable detail levels.
 */
export class DefaultMicroserviceErrorLogger implements IErrorLogger {
  private readonly logger = new Logger(DefaultMicroserviceErrorLogger.name);

  /**
   * Logs error information with configurable detail level
   *
   * @param exception - The original RPC exception
   * @param errorDetails - Structured error details
   * @param context - Microservice context information
   * @param config - Filter configuration options
   */
  logError(
    exception: RpcException,
    errorDetails: IErrorDetails,
    context: IMicroserviceContext,
    config: IGlobalMicroserviceFilterConfig,
  ): void {
    if (config.enableDetailedLogging) {
      this.logDetailedError(exception, errorDetails, context, config);
    } else {
      this.logBasicError(errorDetails);
    }
  }

  /**
   * Logs basic error information
   */
  private logBasicError(errorDetails: IErrorDetails): void {
    this.logger.error(`RPC Error [${errorDetails.errorId}]: ${errorDetails.message}`, {
      errorId: errorDetails.errorId,
      name: errorDetails.name,
      status: errorDetails.status,
      timestamp: errorDetails.timestamp,
    });
  }

  /**
   * Logs detailed error information including context and stack trace
   */
  private logDetailedError(
    exception: RpcException,
    errorDetails: IErrorDetails,
    context: IMicroserviceContext,
    config: IGlobalMicroserviceFilterConfig,
  ): void {
    const logContext: Record<string, unknown> = {
      errorId: errorDetails.errorId,
      name: errorDetails.name,
      status: errorDetails.status,
      timestamp: errorDetails.timestamp,
      pattern: context.pattern,
      transport: context.transport,
      hasData: context.data !== undefined,
    };

    // Add metadata if available
    if (errorDetails.metadata) {
      logContext.metadata = errorDetails.metadata;
    }

    // Add stack trace if configured
    if (config.includeStackTrace && errorDetails.stack) {
      logContext.stack = errorDetails.stack;
    }

    // Add debug context if enabled
    if (config.enableDebugMode) {
      logContext.debugContext = {
        contextMetadata: context.metadata,
        additionalContext: context.additionalContext,
      };
    }

    this.logger.error(`RPC Error [${errorDetails.errorId}]: ${errorDetails.message}`, logContext);
  }
}

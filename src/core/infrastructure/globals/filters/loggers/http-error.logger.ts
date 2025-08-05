import { Logger, HttpException } from '@nestjs/common';

import {
  IErrorLogger,
  IErrorDetails,
  IHttpContext,
  IGlobalHttpFilterConfig,
} from '@core/infrastructure/globals/filters/types/http-filter.types';

/**
 * Default implementation for logging HTTP errors
 *
 * This class follows the Single Responsibility Principle by only handling
 * the logging of HTTP errors with configurable detail levels.
 */
export class DefaultHttpErrorLogger implements IErrorLogger {
  private readonly logger = new Logger(DefaultHttpErrorLogger.name);

  /**
   * Logs HTTP error information with configurable detail levels
   *
   * @param exception - The original HTTP exception
   * @param errorDetails - The extracted error details
   * @param context - The HTTP context information
   * @param config - Configuration for logging behavior
   */
  logError(
    exception: HttpException,
    errorDetails: IErrorDetails,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): void {
    if (config.enableDetailedLogging) {
      this.logDetailedError(exception, errorDetails, context, config);
    } else {
      this.logBasicError(errorDetails, context);
    }
  }

  /**
   * Logs detailed error information including context and stack trace
   */
  private logDetailedError(
    exception: HttpException,
    errorDetails: IErrorDetails,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): void {
    const logMessage = this.buildDetailedLogMessage(errorDetails, context);
    const logMetadata = this.buildLogMetadata(exception, errorDetails, context, config);

    this.logger.error(logMessage, logMetadata);

    // Log stack trace separately if enabled and available
    if (config.includeStackTrace && errorDetails.stack) {
      this.logger.debug(`Stack trace for ${errorDetails.name}:`, errorDetails.stack);
    }
  }

  /**
   * Logs basic error information with minimal details
   */
  private logBasicError(errorDetails: IErrorDetails, context: IHttpContext): void {
    const logMessage = `HTTP ${errorDetails.status} - ${errorDetails.message} - ${context.method} ${context.url}`;
    this.logger.error(logMessage);
  }

  /**
   * Builds a detailed log message string
   */
  private buildDetailedLogMessage(errorDetails: IErrorDetails, context: IHttpContext): string {
    return [
      `HTTP Error Occurred:`,
      `Status: ${errorDetails.status}`,
      `Message: ${errorDetails.message}`,
      `Path: ${context.method} ${context.url}`,
      `Timestamp: ${errorDetails.timestamp}`,
    ].join(' | ');
  }

  /**
   * Builds metadata object for structured logging
   */
  private buildLogMetadata(
    exception: HttpException,
    errorDetails: IErrorDetails,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): Record<string, unknown> {
    const metadata: Record<string, unknown> = {
      status: errorDetails.status,
      message: errorDetails.message,
      path: context.url,
      method: context.method,
      timestamp: errorDetails.timestamp,
      exceptionName: exception.name,
    };

    // Add additional context information in debug mode
    if (config.enableDebugMode) {
      metadata.userAgent = context.userAgent;
      metadata.ip = context.ip;
      metadata.errorName = errorDetails.name;
    }

    // Add custom fields if configured
    if (config.customErrorFields && Object.keys(config.customErrorFields).length > 0) {
      metadata.customFields = config.customErrorFields;
    }

    return metadata;
  }
}

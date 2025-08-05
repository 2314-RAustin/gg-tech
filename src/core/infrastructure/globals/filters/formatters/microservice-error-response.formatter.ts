import {
  IErrorDetails,
  IErrorResponse,
  IErrorResponseFormatter,
  IGlobalMicroserviceFilterConfig,
  IMicroserviceContext,
} from '@core/infrastructure/globals/filters/types/microservice-filter.types';

/**
 * Default implementation for formatting microservice error responses
 *
 * This formatter follows the Single Responsibility Principle by focusing
 * solely on formatting structured error details into standardized response objects.
 */
export class DefaultMicroserviceErrorResponseFormatter implements IErrorResponseFormatter {
  /**
   * Formats error details into a standardized response object
   *
   * @param errorDetails - Structured error details
   * @param context - Microservice context information
   * @param config - Filter configuration options
   * @returns Formatted error response
   */
  formatErrorResponse(
    errorDetails: IErrorDetails,
    context: IMicroserviceContext,
    config: IGlobalMicroserviceFilterConfig,
  ): IErrorResponse {
    // Create base error response
    const errorResponse: IErrorResponse = {
      error: {
        message: errorDetails.message,
        name: errorDetails.name,
        status: errorDetails.status,
        timestamp: errorDetails.timestamp,
        errorId: errorDetails.errorId,
      },
    };

    // Add metadata if available
    if (errorDetails.metadata) {
      errorResponse.error.metadata = errorDetails.metadata;
    }

    // Add stack trace if configured and available
    if (config.includeStackTrace && errorDetails.stack) {
      errorResponse.stack = errorDetails.stack;
    }

    // Add debug context if enabled
    if (config.enableDebugMode) {
      errorResponse.debug = this.createDebugContext(context, config);
    }

    // Add custom error fields from configuration
    if (config.customErrorFields) {
      Object.assign(errorResponse, config.customErrorFields);
    }

    return errorResponse;
  }

  /**
   * Creates debug context information
   */
  private createDebugContext(
    context: IMicroserviceContext,
    _config: IGlobalMicroserviceFilterConfig,
  ): Record<string, unknown> {
    const debugContext: Record<string, unknown> = {
      pattern: context.pattern,
      transport: context.transport,
      hasData: context.data !== undefined,
    };

    // Add additional context if available
    if (context.metadata && Object.keys(context.metadata).length > 0) {
      debugContext.metadata = context.metadata;
    }

    if (context.additionalContext && Object.keys(context.additionalContext).length > 0) {
      debugContext.additionalContext = context.additionalContext;
    }

    return debugContext;
  }
}

import {
  IErrorResponseFormatter,
  IErrorResponse,
  IErrorDetails,
  IHttpContext,
  IGlobalHttpFilterConfig,
} from '@core/infrastructure/globals/filters/types/http-filter.types';

/**
 * Default implementation for formatting error responses
 *
 * This class follows the Single Responsibility Principle by only handling
 * the formatting of error details into standardized response objects.
 */
export class DefaultHttpErrorResponseFormatter implements IErrorResponseFormatter {
  /**
   * Formats error details into a standardized error response
   *
   * @param errorDetails - The extracted error details
   * @param context - The HTTP context information
   * @param config - Configuration for response formatting
   * @returns Formatted error response object
   */
  formatErrorResponse(
    errorDetails: IErrorDetails,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): IErrorResponse {
    const response: IErrorResponse = {
      error: this.formatErrorObject(errorDetails),
      timestamp: errorDetails.timestamp,
      path: errorDetails.path,
      ...(config.includeStackTrace && errorDetails.stack && { stack: errorDetails.stack }),
      ...(config.customErrorFields &&
        Object.keys(config.customErrorFields).length > 0 && {
          additionalData: {
            ...config.customErrorFields,
            ...this.extractContextMetadata(context, config),
          },
        }),
    };

    return response;
  }

  /**
   * Formats the error details into a structured error object
   */
  private formatErrorObject(errorDetails: IErrorDetails): IErrorDetails {
    return {
      message: errorDetails.message,
      errors: errorDetails.errors,
      name: errorDetails.name,
      status: errorDetails.status,
      timestamp: errorDetails.timestamp,
      path: errorDetails.path,
    };
  }

  /**
   * Extracts additional metadata from the HTTP context if debug mode is enabled
   */
  private extractContextMetadata(
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): Record<string, unknown> {
    if (!config.enableDebugMode) {
      return {};
    }

    return {
      method: context.method,
      userAgent: context.userAgent,
      ip: config.enableDetailedLogging ? context.ip : undefined,
    };
  }
}

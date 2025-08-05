import { ArgumentsHost } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

/**
 * Configuration options for the global microservice exception filter
 */
export interface IGlobalMicroserviceFilterConfig {
  /**
   * Whether to include stack traces in error responses
   * @default false
   */
  includeStackTrace?: boolean;

  /**
   * Whether to enable detailed logging of errors
   * @default true
   */
  enableDetailedLogging?: boolean;

  /**
   * Custom fields to include in error responses
   * @default {}
   */
  customErrorFields?: Record<string, unknown>;

  /**
   * Whether to sanitize error messages before sending
   * @default false
   */
  sanitizeErrorMessages?: boolean;

  /**
   * Maximum length of stack traces in characters
   * @default 1000
   */
  maxStackTraceLength?: number;

  /**
   * Whether to enable debug mode with additional context
   * @default false
   */
  enableDebugMode?: boolean;
}

/**
 * Structured error details extracted from exceptions
 */
export interface IErrorDetails {
  /**
   * Error message
   */
  message: string;

  /**
   * Error name/type
   */
  name: string;

  /**
   * HTTP status code equivalent for microservice errors
   */
  status: number;

  /**
   * Stack trace if available and configured
   */
  stack?: string;

  /**
   * Additional error metadata
   */
  metadata?: Record<string, unknown>;

  /**
   * Timestamp when the error occurred
   */
  timestamp: string;

  /**
   * Unique error identifier
   */
  errorId: string;
}

/**
 * Microservice context information
 */
export interface IMicroserviceContext {
  /**
   * Pattern or command that triggered the exception
   */
  pattern?: string;

  /**
   * Data payload sent with the request
   */
  data?: unknown;

  /**
   * Message metadata if available
   */
  metadata?: Record<string, unknown>;

  /**
   * Microservice transport type
   */
  transport?: string;

  /**
   * Additional context information
   */
  additionalContext?: Record<string, unknown>;
}

/**
 * Formatted error response for microservices
 */
export interface IErrorResponse {
  /**
   * Error information
   */
  error: {
    message: string;
    name: string;
    status: number;
    timestamp: string;
    errorId: string;
    metadata?: Record<string, unknown>;
  };

  /**
   * Stack trace if configured to include
   */
  stack?: string;

  /**
   * Custom additional fields
   */
  [key: string]: unknown;
}

/**
 * Strategy interface for extracting microservice context information
 */
export interface IMicroserviceContextExtractor {
  /**
   * Extracts context information from the microservice arguments host
   *
   * @param host - The arguments host containing execution context
   * @returns Extracted microservice context information
   */
  extractContext(host: ArgumentsHost): IMicroserviceContext;
}

/**
 * Strategy interface for extracting error details from RPC exceptions
 */
export interface IErrorDetailsExtractor {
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
  ): IErrorDetails;
}

/**
 * Strategy interface for formatting error responses
 */
export interface IErrorResponseFormatter {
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
  ): IErrorResponse;
}

/**
 * Strategy interface for logging errors
 */
export interface IErrorLogger {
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
  ): void;
}

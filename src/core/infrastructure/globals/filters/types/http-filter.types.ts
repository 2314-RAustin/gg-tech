import { HttpException, ArgumentsHost } from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Configuration interface for the global HTTP exception filter
 */
export interface IGlobalHttpFilterConfig {
  readonly includeStackTrace?: boolean;
  readonly enableDetailedLogging?: boolean;
  readonly customErrorFields?: Record<string, unknown>;
  readonly sanitizeErrorMessages?: boolean;
  readonly maxStackTraceLength?: number;
  readonly enableDebugMode?: boolean;
}

/**
 * Interface for error information extraction
 */
export interface IErrorDetails {
  readonly message: string;
  readonly errors: Record<string, unknown>;
  readonly name: string;
  readonly status: number;
  readonly stack?: string;
  readonly timestamp?: string;
  readonly path?: string;
}

/**
 * Interface for HTTP context extraction
 */
export interface IHttpContext {
  readonly request: Request;
  readonly response: Response;
  readonly url: string;
  readonly method: string;
  readonly userAgent?: string;
  readonly ip?: string;
}

/**
 * Interface for error response formatting
 */
export interface IErrorResponse {
  readonly stack?: string;
  readonly error: IErrorDetails | string;
  readonly timestamp?: string;
  readonly path?: string;
  readonly additionalData?: Record<string, unknown>;
}

/**
 * Interface for HTTP context extraction strategy
 */
export interface IHttpContextExtractor {
  extractContext(host: ArgumentsHost): IHttpContext;
}

/**
 * Interface for error details extraction strategy
 */
export interface IErrorDetailsExtractor {
  extractErrorDetails(
    exception: HttpException,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): IErrorDetails;
}

/**
 * Interface for error response formatting strategy
 */
export interface IErrorResponseFormatter {
  formatErrorResponse(
    errorDetails: IErrorDetails,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): IErrorResponse;
}

/**
 * Interface for error logging strategy
 */
export interface IErrorLogger {
  logError(
    exception: HttpException,
    errorDetails: IErrorDetails,
    context: IHttpContext,
    config: IGlobalHttpFilterConfig,
  ): void;
}

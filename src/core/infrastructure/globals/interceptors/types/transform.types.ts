import { ExecutionContext } from '@nestjs/common';

/**
 * Interface for standardized API response structure
 */
export interface IApiResponse<T = unknown> {
  readonly statusCode: number;
  readonly errors: Record<string, string | string[]>;
  readonly data: T;
  readonly timestamp: string;
  readonly path: string;
}

/**
 * Interface for response metadata extraction
 */
export interface IResponseMetadata {
  readonly statusCode: number;
  readonly path: string;
  readonly timestamp: string;
}

/**
 * Interface for response transformation strategies
 */
export interface IResponseTransformationStrategy<T = unknown> {
  shouldTransform(data: T, context: ExecutionContext): boolean;
  transform(data: T, metadata: IResponseMetadata): IApiResponse<T> | undefined;
}

/**
 * Interface for response metadata extractors
 */
export interface IResponseMetadataExtractor {
  extractMetadata(context: ExecutionContext): IResponseMetadata;
}

/**
 * Configuration interface for the global transform interceptor
 */
export interface IGlobalTransformInterceptorConfig {
  readonly includeTimestamp?: boolean;
  readonly includePath?: boolean;
  readonly customErrorsField?: Record<string, string | string[]>;
  readonly enableDebugMode?: boolean;
}

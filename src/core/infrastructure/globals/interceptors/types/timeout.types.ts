import { ExecutionContext } from '@nestjs/common';

/**
 * Configuration interface for the global timeout interceptor
 */
export interface IGlobalTimeoutInterceptorConfig {
  readonly defaultTimeoutMs?: number;
  readonly enableCustomTimeouts?: boolean;
  readonly timeoutErrorMessage?: string;
  readonly enableDebugLogging?: boolean;
  readonly maxTimeoutMs?: number;
  readonly minTimeoutMs?: number;
}

/**
 * Interface for timeout strategy implementations
 */
export interface ITimeoutStrategy {
  getTimeoutForContext(context: ExecutionContext): number;
  createTimeoutError(timeoutMs: number, context: ExecutionContext): Error;
}

/**
 * Interface for timeout context analyzers
 */
export interface ITimeoutContextAnalyzer {
  analyzeContext(context: ExecutionContext): ITimeoutContextInfo;
}

/**
 * Information about the execution context for timeout decisions
 */
export interface ITimeoutContextInfo {
  readonly handlerName: string;
  readonly className: string;
  readonly httpMethod?: string;
  readonly route?: string;
  readonly isLongRunningOperation?: boolean;
}

/**
 * Interface for timeout error factories
 */
export interface ITimeoutErrorFactory {
  createTimeoutError(timeoutMs: number, context: ExecutionContext): Error;
}

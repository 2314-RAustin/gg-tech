import {
  ExecutionContext,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';

import { TimeoutContextAnalyzer } from '@core/infrastructure/globals/interceptors/analyzers/timeout-context.analyzer';
import {
  IGlobalTimeoutInterceptorConfig,
  ITimeoutStrategy,
} from '@core/infrastructure/globals/interceptors/types/timeout.types';

/**
 * Default timeout strategy implementation
 * Provides configurable timeout behavior based on context analysis
 */
@Injectable()
export class DefaultTimeoutStrategy implements ITimeoutStrategy {
  private static readonly DEFAULT_TIMEOUT_MS = 30000; // 30 seconds
  private static readonly LONG_RUNNING_TIMEOUT_MS = 300000; // 5 minutes
  private static readonly MAX_TIMEOUT_MS = 600000; // 10 minutes
  private static readonly MIN_TIMEOUT_MS = 1000; // 1 second

  constructor(
    private readonly contextAnalyzer: TimeoutContextAnalyzer,
    private readonly config: IGlobalTimeoutInterceptorConfig = {},
  ) {}

  /**
   * Determines the appropriate timeout for the given execution context
   * @param context - Execution context
   * @returns Timeout in milliseconds
   */
  getTimeoutForContext(context: ExecutionContext): number {
    const contextInfo = this.contextAnalyzer.analyzeContext(context);
    const baseTimeout = this.getBaseTimeout(contextInfo.isLongRunningOperation);
    const configuredTimeout = this.config.defaultTimeoutMs ?? baseTimeout;

    return this.enforceTimeoutLimits(configuredTimeout);
  }

  /**
   * Creates a timeout error with context information
   * @param timeoutMs - Timeout that was exceeded
   * @param context - Execution context
   * @returns RequestTimeoutException
   */
  createTimeoutError(timeoutMs: number, context: ExecutionContext): Error {
    const contextInfo = this.contextAnalyzer.analyzeContext(context);
    const message = this.buildTimeoutErrorMessage(timeoutMs, contextInfo);

    return new RequestTimeoutException(message);
  }

  /**
   * Gets the base timeout based on operation type
   */
  private getBaseTimeout(isLongRunning?: boolean): number {
    return isLongRunning
      ? DefaultTimeoutStrategy.LONG_RUNNING_TIMEOUT_MS
      : DefaultTimeoutStrategy.DEFAULT_TIMEOUT_MS;
  }

  /**
   * Enforces minimum and maximum timeout limits
   */
  private enforceTimeoutLimits(timeout: number): number {
    const maxTimeout =
      this.config.maxTimeoutMs ?? DefaultTimeoutStrategy.MAX_TIMEOUT_MS;
    const minTimeout =
      this.config.minTimeoutMs ?? DefaultTimeoutStrategy.MIN_TIMEOUT_MS;

    return Math.max(minTimeout, Math.min(maxTimeout, timeout));
  }

  /**
   * Builds a descriptive timeout error message
   */
  private buildTimeoutErrorMessage(
    timeoutMs: number,
    contextInfo: {
      handlerName: string;
      className: string;
      httpMethod?: string;
      route?: string;
    },
  ): string {
    const customMessage = this.config.timeoutErrorMessage;
    if (customMessage) {
      return customMessage;
    }

    const timeoutSeconds = timeoutMs / 1000;
    const operation = `${contextInfo.className}.${contextInfo.handlerName}`;
    const httpInfo =
      contextInfo.httpMethod && contextInfo.route
        ? ` (${contextInfo.httpMethod} ${contextInfo.route})`
        : '';

    return `Request timeout after ${timeoutSeconds}s for operation: ${operation}${httpInfo}`;
  }
}

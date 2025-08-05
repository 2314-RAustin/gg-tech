import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

import { TimeoutContextAnalyzer } from '@core/infrastructure/globals/interceptors/analyzers/timeout-context.analyzer';
import { DefaultTimeoutStrategy } from '@core/infrastructure/globals/interceptors/strategies/default-timeout.strategy';
import {
  IGlobalTimeoutInterceptorConfig,
  ITimeoutStrategy,
} from '@core/infrastructure/globals/interceptors/types/timeout.types';

/**
 * Global timeout interceptor with enhanced configuration and context awareness
 *
 * This interceptor provides:
 * - Configurable timeout values based on operation type
 * - Context-aware timeout decisions
 * - Long-running operation detection
 * - Detailed timeout error messages
 * - SOLID design principles compliance
 */
@Injectable()
export class TimeoutGlobalInterceptor implements NestInterceptor {
  private static readonly DEFAULT_CONFIG: Required<IGlobalTimeoutInterceptorConfig> =
    {
      defaultTimeoutMs: 30000, // 30 seconds
      enableCustomTimeouts: true,
      timeoutErrorMessage: '',
      enableDebugLogging: false,
      maxTimeoutMs: 600000, // 10 minutes
      minTimeoutMs: 1000, // 1 second
    };

  constructor(
    private readonly timeoutStrategy: ITimeoutStrategy = new DefaultTimeoutStrategy(
      new TimeoutContextAnalyzer(),
    ),
    private readonly config: IGlobalTimeoutInterceptorConfig = {},
  ) {}

  /**
   * Intercepts the request and applies timeout behavior
   * @param context - Execution context
   * @param next - Call handler for the next interceptor/handler
   * @returns Observable with timeout applied
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const timeoutMs = this.determineTimeout(context);

    if (this.shouldLogDebugInfo) {
      this.logTimeoutInfo(context, timeoutMs);
    }

    return next.handle().pipe(
      timeout(timeoutMs),
      catchError((error: unknown) => {
        if (error instanceof TimeoutError) {
          const timeoutError = this.timeoutStrategy.createTimeoutError(
            timeoutMs,
            context,
          );
          return throwError(() => timeoutError);
        }
        return throwError(() => error);
      }),
    );
  }

  /**
   * Determines the appropriate timeout for the current context
   * @param context - Execution context
   * @returns Timeout in milliseconds
   */
  private determineTimeout(context: ExecutionContext): number {
    if (!this.mergedConfig.enableCustomTimeouts) {
      return this.mergedConfig.defaultTimeoutMs;
    }

    return this.timeoutStrategy.getTimeoutForContext(context);
  }

  /**
   * Logs timeout information for debugging purposes
   * @param context - Execution context
   * @param timeoutMs - Applied timeout in milliseconds
   */
  private logTimeoutInfo(context: ExecutionContext, timeoutMs: number): void {
    const handlerName = context.getHandler().name;
    const className = context.getClass().name;
    const timeoutSeconds = timeoutMs / 1000;

    // In a real application, you would use a proper logger instead of console

    console.debug(
      `Timeout applied: ${timeoutSeconds}s for ${className}.${handlerName}`,
    );
  }

  /**
   * Gets the merged configuration with defaults
   */
  private get mergedConfig(): Required<IGlobalTimeoutInterceptorConfig> {
    return { ...TimeoutGlobalInterceptor.DEFAULT_CONFIG, ...this.config };
  }

  /**
   * Determines if debug logging should be performed
   */
  private get shouldLogDebugInfo(): boolean {
    return this.mergedConfig.enableDebugLogging;
  }
}

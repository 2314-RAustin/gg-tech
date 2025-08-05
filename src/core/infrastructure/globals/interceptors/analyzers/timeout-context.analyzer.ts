import { ExecutionContext, Injectable } from '@nestjs/common';

import {
  ITimeoutContextAnalyzer,
  ITimeoutContextInfo,
} from '@core/infrastructure/globals/interceptors/types/timeout.types';

/**
 * Default implementation for analyzing execution context for timeout decisions
 */
@Injectable()
export class TimeoutContextAnalyzer implements ITimeoutContextAnalyzer {
  /**
   * Analyzes the execution context to extract relevant information for timeout decisions
   * @param context - NestJS execution context
   * @returns Context information object
   */
  analyzeContext(context: ExecutionContext): ITimeoutContextInfo {
    const handlerName = this.getHandlerName(context);
    const className = this.getClassName(context);
    const httpInfo = this.extractHttpInfo(context);

    return {
      handlerName,
      className,
      httpMethod: httpInfo.method,
      route: httpInfo.route,
      isLongRunningOperation: this.isLongRunningOperation(
        handlerName,
        className,
      ),
    };
  }

  /**
   * Gets the handler method name from the execution context
   */
  private getHandlerName(context: ExecutionContext): string {
    return context.getHandler().name || 'unknown';
  }

  /**
   * Gets the class name from the execution context
   */
  private getClassName(context: ExecutionContext): string {
    return context.getClass().name || 'unknown';
  }

  /**
   * Extracts HTTP-specific information if available
   */
  private extractHttpInfo(context: ExecutionContext): {
    method?: string;
    route?: string;
  } {
    try {
      if (context.getType() === 'http') {
        const httpContext = context.switchToHttp();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const request = httpContext.getRequest();

        return {
          method: this.getHttpMethod(request),
          route: this.getHttpRoute(request),
        };
      }
    } catch {
      // Not an HTTP context or error accessing context, return empty info
    }

    return {};
  }

  /**
   * Gets the HTTP method from the request object
   */
  private getHttpMethod(request: unknown): string | undefined {
    if (
      typeof request === 'object' &&
      request !== null &&
      'method' in request
    ) {
      const method = (request as { method: unknown }).method;
      return typeof method === 'string' ? method : undefined;
    }
    return undefined;
  }

  /**
   * Gets the HTTP route from the request object
   */
  private getHttpRoute(request: unknown): string | undefined {
    if (typeof request === 'object' && request !== null && 'route' in request) {
      const route = (request as { route: unknown }).route;
      if (typeof route === 'object' && route !== null && 'path' in route) {
        const path = (route as { path: unknown }).path;
        return typeof path === 'string' ? path : undefined;
      }
    }

    return undefined;
  }

  /**
   * Determines if an operation is likely to be long-running based on naming conventions
   */
  private isLongRunningOperation(
    handlerName: string,
    className: string,
  ): boolean {
    const longRunningKeywords = [
      'upload',
      'download',
      'export',
      'import',
      'process',
      'generate',
      'batch',
      'sync',
      'migrate',
      'backup',
      'restore',
    ];

    const combinedText = `${handlerName} ${className}`.toLowerCase();
    return longRunningKeywords.some((keyword) =>
      combinedText.includes(keyword),
    );
  }
}

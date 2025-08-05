import { ArgumentsHost } from '@nestjs/common';
import { Request, Response } from 'express';

import {
  IHttpContextExtractor,
  IHttpContext,
} from '@core/infrastructure/globals/filters/types/http-filter.types';

/**
 * Default implementation for extracting HTTP context information
 *
 * This class follows the Single Responsibility Principle by only handling
 * the extraction of HTTP context information from the ArgumentsHost.
 *
 * @implements {IHttpContextExtractor}
 */
export class HttpContextExtractor implements IHttpContextExtractor {
  /**
   * Extracts HTTP context information from the execution context
   *
   * @param host - The ArgumentsHost containing the HTTP context
   * @returns HTTP context information including request, response, and metadata
   *
   * @example
   * ```typescript
   * const extractor = new HttpContextExtractor();
   * const context = extractor.extractContext(host);
   * console.log(context.url); // '/api/users'
   * console.log(context.method); // 'GET'
   * ```
   */
  extractContext(host: ArgumentsHost): IHttpContext {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    return {
      request,
      response,
      url: this.extractUrl(request),
      method: this.extractMethod(request),
      userAgent: this.extractUserAgent(request),
      ip: this.extractClientIp(request),
    };
  }

  /**
   * Extracts the URL from the request
   *
   * @param request - Express request object
   * @returns The request URL or a fallback value
   * @private
   */
  private extractUrl(request: Request): string {
    return request.url || request.originalUrl || 'unknown';
  }

  /**
   * Extracts the HTTP method from the request
   *
   * @param request - Express request object
   * @returns The HTTP method in uppercase
   * @private
   */
  private extractMethod(request: Request): string {
    return (request.method || 'UNKNOWN').toUpperCase();
  }

  /**
   * Extracts the user agent from request headers
   *
   * @param request - Express request object
   * @returns The user agent string or undefined
   * @private
   */
  private extractUserAgent(request: Request): string | undefined {
    return request.headers['user-agent'];
  }

  /**
   * Extracts the client IP address from the request
   *
   * @param request - Express request object
   * @returns The client IP address or undefined
   * @private
   */
  private extractClientIp(request: Request): string | undefined {
    return request.ip ?? request.socket?.remoteAddress ?? undefined;
  }
}

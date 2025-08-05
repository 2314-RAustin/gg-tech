import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ResponseMetadataExtractor } from '@core/infrastructure/globals/interceptors/extractors/response-metadata.extractor';
import { DefaultResponseTransformationStrategy } from '@core/infrastructure/globals/interceptors/strategies/default-transformation.strategy';
import {
  IApiResponse,
  IGlobalTransformInterceptorConfig,
  IResponseMetadataExtractor,
  IResponseTransformationStrategy,
} from '@core/infrastructure/globals/interceptors/types/transform.types';

/**
 * Global transform interceptor with enhanced response standardization
 *
 * This interceptor provides:
 * - Consistent API response format
 * - Configurable transformation strategies
 * - Proper handling of special cases (null, undefined)
 * - Extensible metadata extraction
 * - SOLID design principles compliance
 */
@Injectable()
export class TransformGlobalInterceptor<T>
  implements NestInterceptor<T, IApiResponse<T>>
{
  private static readonly DEFAULT_CONFIG: Required<IGlobalTransformInterceptorConfig> =
    {
      includeTimestamp: true,
      includePath: true,
      customErrorsField: {},
      enableDebugMode: false,
    };

  constructor(
    private readonly metadataExtractor: IResponseMetadataExtractor = new ResponseMetadataExtractor(),
    private readonly transformationStrategy: IResponseTransformationStrategy<T> = new DefaultResponseTransformationStrategy<T>(),
    private readonly config: IGlobalTransformInterceptorConfig = {},
  ) {}

  /**
   * Intercepts the response and applies transformation
   * @param context - Execution context
   * @param next - Call handler for the next interceptor/handler
   * @returns Observable with transformed response
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<IApiResponse<T>> {
    return next.handle().pipe(
      map((data: T): IApiResponse<T> => {
        return this.transformResponse(data, context);
      }),
    );
  }

  /**
   * Transforms the response data using the configured strategy
   * @param data - Response data
   * @param context - Execution context
   * @returns Transformed response
   */
  private transformResponse(
    data: T,
    context: ExecutionContext,
  ): IApiResponse<T> {
    // Check if transformation should be applied
    if (!this.transformationStrategy.shouldTransform(data, context)) {
      return this.createPassThroughResponse(data, context);
    }

    // Extract metadata
    const metadata = this.metadataExtractor.extractMetadata(context);

    // Apply transformation
    const transformedResponse = this.transformationStrategy.transform(
      data,
      metadata,
    );

    // Handle special cases where transformation returns undefined
    if (transformedResponse === undefined) {
      return this.handleSpecialCaseResponse(data, context);
    }

    // Apply configuration overrides
    return this.applyConfigurationOverrides(transformedResponse);
  }

  /**
   * Creates a pass-through response when transformation is not needed
   */
  private createPassThroughResponse(
    data: T,
    context: ExecutionContext,
  ): IApiResponse<T> {
    const metadata = this.metadataExtractor.extractMetadata(context);
    return {
      statusCode: metadata.statusCode,
      errors: this.mergedConfig.customErrorsField,
      data,
      timestamp: metadata.timestamp,
      path: metadata.path,
    };
  }

  /**
   * Handles special cases like null and undefined data
   */
  private handleSpecialCaseResponse(
    data: T,
    context: ExecutionContext,
  ): IApiResponse<T> {
    const httpContext = context.switchToHttp();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const response = httpContext.getResponse();

    // Set appropriate status codes for special cases
    if (data === undefined) {
      this.setResponseStatus(response, 204);
    } else if (data === null) {
      this.setResponseStatus(response, 404);
    }

    // Return undefined as IApiResponse<T> for special cases
    // This maintains the contract while handling edge cases
    return undefined as unknown as IApiResponse<T>;
  }

  /**
   * Applies configuration overrides to the response
   */
  private applyConfigurationOverrides(
    response: IApiResponse<T>,
  ): IApiResponse<T> {
    const mergedConfig = this.mergedConfig;

    return {
      ...response,
      errors: { ...response.errors, ...mergedConfig.customErrorsField },
      timestamp: mergedConfig.includeTimestamp ? response.timestamp : '',
      path: mergedConfig.includePath ? response.path : '',
    };
  }

  /**
   * Sets the HTTP status code on the response object
   */
  private setResponseStatus(response: unknown, statusCode: number): void {
    if (
      typeof response === 'object' &&
      response !== null &&
      'status' in response
    ) {
      const statusMethod = (response as { status: unknown }).status;
      if (typeof statusMethod === 'function') {
        (statusMethod as (code: number) => void)(statusCode);
      }
    }
  }

  /**
   * Gets the merged configuration with defaults
   */
  private get mergedConfig(): Required<IGlobalTransformInterceptorConfig> {
    return { ...TransformGlobalInterceptor.DEFAULT_CONFIG, ...this.config };
  }
}

import { ArgumentsHost } from '@nestjs/common';

import {
  IMicroserviceContext,
  IMicroserviceContextExtractor,
} from '@core/infrastructure/globals/filters/types/microservice-filter.types';

/**
 * Default implementation for extracting microservice context information
 *
 * This extractor follows the Single Responsibility Principle by focusing
 * solely on extracting and structuring microservice context data from
 * the NestJS arguments host.
 */
export class MicroserviceContextExtractor implements IMicroserviceContextExtractor {
  /**
   * Extracts context information from the microservice arguments host
   *
   * @param host - The arguments host containing execution context
   * @returns Extracted microservice context information
   */
  extractContext(host: ArgumentsHost): IMicroserviceContext {
    try {
      const rpcContext = host.switchToRpc();
      const data: unknown = rpcContext.getData();
      const context: unknown = rpcContext.getContext();

      return {
        pattern: this.extractPattern(context),
        data,
        metadata: this.extractMetadata(context),
        transport: this.extractTransport(context),
        additionalContext: this.extractAdditionalContext(context),
      };
    } catch {
      // Fallback when context extraction fails
      return {
        pattern: 'unknown',
        data: undefined,
        metadata: {},
        transport: 'unknown',
        additionalContext: { extractionError: true },
      };
    }
  }

  /**
   * Extracts the pattern/command from the RPC context
   */
  private extractPattern(context: unknown): string {
    try {
      if (typeof context === 'object' && context !== null) {
        const contextObj = context as Record<string, unknown>;

        // Try different possible pattern field names
        const patternFields = ['pattern', 'cmd', 'command', 'topic'];
        for (const field of patternFields) {
          if (field in contextObj && typeof contextObj[field] === 'string') {
            return contextObj[field];
          }
        }

        // Try to extract from nested objects
        if ('args' in contextObj && Array.isArray(contextObj.args) && contextObj.args.length > 0) {
          const firstArg: unknown = contextObj.args[0];
          if (typeof firstArg === 'string') {
            return firstArg;
          }
        }
      }

      return 'unknown';
    } catch {
      return 'unknown';
    }
  }

  /**
   * Extracts metadata from the RPC context
   */
  private extractMetadata(context: unknown): Record<string, unknown> {
    try {
      if (typeof context === 'object' && context !== null) {
        const contextObj = context as Record<string, unknown>;

        // Try to extract metadata field
        if ('metadata' in contextObj && typeof contextObj.metadata === 'object') {
          return contextObj.metadata as Record<string, unknown>;
        }

        // Try to extract headers
        if ('headers' in contextObj && typeof contextObj.headers === 'object') {
          return contextObj.headers as Record<string, unknown>;
        }
      }

      return {};
    } catch {
      return {};
    }
  }

  /**
   * Extracts transport type from the RPC context
   */
  private extractTransport(context: unknown): string {
    try {
      if (typeof context === 'object' && context !== null) {
        const contextObj = context as Record<string, unknown>;

        // Try to extract transport information
        if ('transport' in contextObj && typeof contextObj.transport === 'string') {
          return contextObj.transport;
        }

        // Try to extract from constructor name or type
        if ('constructor' in contextObj && typeof contextObj.constructor === 'function') {
          return contextObj.constructor.name || 'unknown';
        }
      }

      return 'unknown';
    } catch {
      return 'unknown';
    }
  }

  /**
   * Extracts additional context information
   */
  private extractAdditionalContext(context: unknown): Record<string, unknown> {
    try {
      if (typeof context === 'object' && context !== null) {
        const contextObj = context as Record<string, unknown>;

        // Extract all other fields that might be useful
        const additionalContext: Record<string, unknown> = {};
        const excludedFields = [
          'pattern',
          'cmd',
          'command',
          'topic',
          'metadata',
          'headers',
          'transport',
        ];

        Object.keys(contextObj).forEach(key => {
          if (!excludedFields.includes(key)) {
            additionalContext[key] = contextObj[key];
          }
        });

        return additionalContext;
      }

      return {};
    } catch {
      return {};
    }
  }
}

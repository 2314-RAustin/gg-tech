import { Response } from 'supertest';

import {
  IErrorResponse,
  ISuccessResponse,
  IValidationErrorResponse,
  IValidationError,
} from '../types';

/**
 * Utilities para manejar y validar respuestas de API en tests E2E
 */
export class ResponseHelpers {
  /**
   * Convierte una respuesta de SuperTest a una respuesta de validación tipada
   */
  static asValidationErrorResponse(response: Response): IValidationErrorResponse {
    return response as unknown as IValidationErrorResponse;
  }

  /**
   * Convierte una respuesta de SuperTest a una respuesta de error tipada
   */
  static asErrorResponse(response: Response): IErrorResponse {
    return response as unknown as IErrorResponse;
  }

  /**
   * Convierte una respuesta de SuperTest a una respuesta de éxito tipada
   */
  static asSuccessResponse<T = unknown>(response: Response): ISuccessResponse<T> {
    return response as unknown as ISuccessResponse<T>;
  }

  /**
   * Busca un error de validación específico por nombre de campo
   */
  static findValidationError(
    errors: IValidationError[],
    fieldName: string,
  ): IValidationError | undefined {
    return errors.find((error) => error.field === fieldName);
  }

  /**
   * Valida que una respuesta de éxito tenga la estructura correcta
   */
  static expectSuccessResponse<T = unknown>(
    response: Response,
    expectedStatusCode = 201,
  ): ISuccessResponse<T> {
    expect(response.status).toBe(expectedStatusCode);
    expect(response.body).toHaveProperty('data');
    expect(response.body).toHaveProperty('statusCode', expectedStatusCode);
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('path');
    expect(response.body).toHaveProperty('errors');

    return this.asSuccessResponse<T>(response);
  }

  /**
   * Valida que una respuesta de error de validación tenga la estructura correcta
   */
  static expectValidationErrorResponse(
    response: Response,
    expectedFieldName?: string,
  ): IValidationErrorResponse {
    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Validation failed');
    expect(Array.isArray(response.body.error.errors)).toBe(true);

    if (expectedFieldName) {
      const fieldError = this.findValidationError(response.body.error.errors, expectedFieldName);
      expect(fieldError).toBeDefined();
    }

    return this.asValidationErrorResponse(response);
  }

  /**
   * Valida que una respuesta de error de negocio tenga la estructura correcta
   */
  static expectBusinessErrorResponse(
    response: Response,
    expectedStatusCode = 409,
    expectedMessageContains?: string,
  ): IErrorResponse {
    expect(response.status).toBe(expectedStatusCode);
    expect(response.body).toHaveProperty('message');
    expect(response.body).toHaveProperty('statusCode', expectedStatusCode);
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('path');

    if (expectedMessageContains) {
      expect(response.body.message).toContain(expectedMessageContains);
    }

    return this.asErrorResponse(response);
  }

  /**
   * Valida que una fecha sea válida y esté en formato ISO
   */
  static expectValidISODate(dateString: string): void {
    expect(typeof dateString).toBe('string');
    expect(new Date(dateString).toString()).not.toBe('Invalid Date');
    // Verifica que sea un formato ISO válido
    expect(dateString).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  }

  /**
   * Valida que un UUID sea válido
   */
  static expectValidUUID(uuid: string): void {
    expect(typeof uuid).toBe('string');
    expect(uuid).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  }
}

import { faker } from '@faker-js/faker';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { IPlatformPayload, PartialPlatformPayloadType, IUpdatePlatformPayload } from '../types';

/**
 * Factory para generar payloads de plataforma para tests
 */
export class PlatformFactory {
  private static readonly VALID_COUNTRIES = [
    'United States',
    'United Kingdom',
    'Canada',
    'Germany',
    'France',
    'Spain',
  ];

  private static readonly MIN_TITLE_LENGTH = 2;
  private static readonly MAX_TITLE_LENGTH = 100;
  private static readonly MIN_DESCRIPTION_LENGTH = 10;
  private static readonly MAX_DESCRIPTION_LENGTH = 500;

  /**
   * Crea un payload válido para crear una plataforma
   */
  static createValidPayload(): IPlatformPayload {
    // Generate a compliant title using only allowed characters
    const companyWords = faker.company
      .name()
      .replace(/[^a-zA-ZÀ-ÿ\u0100-\u017f0-9\s\-_.&+()!]/g, '') // Remove invalid characters
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();

    const uniqueSuffix = `_${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const uniqueTitle = `${companyWords}${uniqueSuffix}`.substring(0, this.MAX_TITLE_LENGTH);

    return {
      title: uniqueTitle,
      url: `https://${faker.internet.domainName()}/${faker.system.fileName()}.png`,
      countryOfOrigin: faker.helpers.arrayElement(this.VALID_COUNTRIES),
      description: faker.lorem.paragraph({ min: 2, max: 4 }),
    };
  }

  /**
   * Crea un payload válido con fecha de lanzamiento
   */
  static createValidPayloadWithLaunchDate(): IPlatformPayload {
    return {
      ...this.createValidPayload(),
      launchDate: faker.date
        .between({ from: '1990-01-01', to: new Date() })
        .toISOString()
        .split('T')[0],
    };
  }

  /**
   * Crea un payload con título inválido
   */
  static createInvalidTitlePayload(titleOverride: string): IPlatformPayload {
    return {
      ...this.createValidPayload(),
      title: titleOverride,
    };
  }

  /**
   * Crea un payload con URL inválida
   */
  static createInvalidUrlPayload(urlOverride: string): IPlatformPayload {
    return {
      ...this.createValidPayload(),
      url: urlOverride,
    };
  }

  /**
   * Crea un payload con país inválido
   */
  static createInvalidCountryPayload(countryOverride: string): IPlatformPayload {
    return {
      ...this.createValidPayload(),
      countryOfOrigin: countryOverride,
    };
  }

  /**
   * Crea un payload con descripción inválida
   */
  static createInvalidDescriptionPayload(descriptionOverride: string): IPlatformPayload {
    return {
      ...this.createValidPayload(),
      description: descriptionOverride,
    };
  }

  /**
   * Crea un payload con fecha de lanzamiento inválida
   */
  static createInvalidDatePayload(dateOverride: string): IPlatformPayload {
    return {
      ...this.createValidPayload(),
      launchDate: dateOverride,
    };
  }

  /**
   * Crea un payload para actualización de plataforma
   */
  static createValidUpdatePayload(): IUpdatePlatformPayload {
    // Generate a compliant title using only allowed characters
    const companyWords = faker.company
      .name()
      .replace(/[^a-zA-ZÀ-ÿ\u0100-\u017f0-9\s\-_.&+()!]/g, '') // Remove invalid characters
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();

    const uniqueSuffix = `_${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const uniqueTitle = `${companyWords}${uniqueSuffix}`.substring(0, this.MAX_TITLE_LENGTH);

    return {
      title: uniqueTitle,
      description: faker.lorem.paragraph({ min: 2, max: 4 }),
      status: 'ACTIVE',
    };
  }

  /**
   * Crea un payload de actualización para desactivar plataforma
   */
  static createDeactivationPayload(): IUpdatePlatformPayload {
    return {
      status: 'INACTIVE',
    };
  }

  /**
   * Crea un payload parcial para tests de campos faltantes
   */
  static createPartialPayload(fields: Partial<IPlatformPayload>): PartialPlatformPayloadType {
    const basePayload = this.createValidPayload();
    return { ...basePayload, ...fields };
  }

  /**
   * Genera un título que sea muy corto
   */
  static generateShortTitle(): string {
    return 'A';
  }

  /**
   * Genera un título que exceda la longitud máxima
   */
  static generateLongTitle(): string {
    return faker.lorem.words(30).substring(0, this.MAX_TITLE_LENGTH + 1);
  }

  /**
   * Genera una descripción muy corta
   */
  static generateShortDescription(): string {
    return faker.lorem.word().substring(0, 5);
  }

  /**
   * Genera una descripción que exceda la longitud máxima
   */
  static generateLongDescription(): string {
    return faker.lorem.paragraphs(10).substring(0, this.MAX_DESCRIPTION_LENGTH + 1);
  }

  /**
   * Genera una URL HTTP (no HTTPS)
   */
  static generateHttpUrl(): string {
    return `http://${faker.internet.domainName()}/icon.png`;
  }

  /**
   * Genera una fecha muy futura (más de 1 año)
   */
  static generateFutureDate(): string {
    const futureDate = faker.date.future({ years: 2, refDate: new Date() });
    return futureDate.toISOString().split('T')[0];
  }

  /**
   * Genera una fecha anterior a 1990
   */
  static generatePastDate(): string {
    const pastDate = faker.date.past({ years: 50, refDate: new Date('1989-12-31') });
    return pastDate.toISOString().split('T')[0];
  }

  /**
   * Obtiene los países válidos disponibles
   */
  static getValidCountries(): string[] {
    return [...this.VALID_COUNTRIES];
  }

  /**
   * Crea una plataforma en la base de datos y retorna su ID
   */
  static async createPlatformInDatabase(app: INestApplication): Promise<string> {
    const platformPayload = this.createValidPayload();

    const res = await request(app.getHttpServer()).post('/catalog/platforms').send(platformPayload);

    if (res.status !== 201) {
      throw new Error(`Failed to create platform: ${JSON.stringify(res.body)}`);
    }

    return (res.body as { data: { id: string } }).data.id;
  }

  /**
   * Obtiene las constantes de validación
   */
  static getValidationLimits(): {
    MIN_TITLE_LENGTH: number;
    MAX_TITLE_LENGTH: number;
    MIN_DESCRIPTION_LENGTH: number;
    MAX_DESCRIPTION_LENGTH: number;
  } {
    return {
      MIN_TITLE_LENGTH: this.MIN_TITLE_LENGTH,
      MAX_TITLE_LENGTH: this.MAX_TITLE_LENGTH,
      MIN_DESCRIPTION_LENGTH: this.MIN_DESCRIPTION_LENGTH,
      MAX_DESCRIPTION_LENGTH: this.MAX_DESCRIPTION_LENGTH,
    };
  }
}

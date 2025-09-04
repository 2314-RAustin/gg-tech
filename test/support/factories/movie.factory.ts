import { faker } from '@faker-js/faker';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { IMoviePayload, PartialMoviePayloadType } from '../types';

/**
 * Factory para generar payloads de película para tests
 */
export class MovieFactory {
  private static readonly VALID_GENRES = [
    'Action',
    'Adventure',
    'Comedy',
    'Drama',
    'Fantasy',
    'Horror',
    'Mystery',
    'Romance',
    'Thriller',
    'Western',
  ];

  private static readonly MAX_TITLE_LENGTH = 200;
  private static readonly MAX_DIRECTOR_LENGTH = 100;
  private static readonly MIN_SCORE = 0;
  private static readonly MAX_SCORE = 10;
  private static readonly MIN_DURATION = 1;
  private static readonly MAX_DURATION = 600;

  /**
   * Crea un payload válido para crear una película
   */
  static createValidPayload(platformIds: string[]): IMoviePayload {
    // Generate a valid image URL with proper extension
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
    const randomExtension = faker.helpers.arrayElement(imageExtensions);
    const imageUrl = `https://${faker.internet.domainName()}/${faker.system.fileName()}.${randomExtension}`;

    return {
      title: faker.lorem.words(2).substring(0, this.MAX_TITLE_LENGTH),
      slug: faker.helpers.slugify(faker.lorem.words(2)).toLowerCase(),
      directorName: faker.person.fullName().substring(0, this.MAX_DIRECTOR_LENGTH),
      genre: faker.helpers.arrayElement(this.VALID_GENRES),
      score: faker.number.float({
        min: this.MIN_SCORE,
        max: this.MAX_SCORE,
        fractionDigits: 1,
      }),
      duration: faker.number.int({
        min: this.MIN_DURATION,
        max: this.MAX_DURATION,
      }),
      imageURL: imageUrl,
      releaseDate: faker.date.past({ years: 5 }).toISOString().split('T')[0],
      platformIds,
    };
  }

  /**
   * Crea un payload válido sin especificar duración (campo opcional)
   */
  static createValidPayloadWithoutDuration(platformIds: string[]): IMoviePayload {
    const payload = this.createValidPayload(platformIds);
    delete payload.duration;
    return payload;
  }

  /**
   * Crea un payload con título inválido
   */
  static createInvalidTitlePayload(platformIds: string[], titleOverride: string): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      title: titleOverride,
    };
  }

  /**
   * Crea un payload con slug inválido
   */
  static createInvalidSlugPayload(platformIds: string[], slugOverride: string): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      slug: slugOverride,
    };
  }

  /**
   * Crea un payload con director inválido
   */
  static createInvalidDirectorPayload(
    platformIds: string[],
    directorOverride: string,
  ): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      directorName: directorOverride,
    };
  }

  /**
   * Crea un payload con género inválido
   */
  static createInvalidGenrePayload(platformIds: string[], genreOverride: string): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      genre: genreOverride,
    };
  }

  /**
   * Crea un payload con puntuación inválida
   */
  static createInvalidScorePayload(platformIds: string[], scoreOverride: number): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      score: scoreOverride,
    };
  }

  /**
   * Crea un payload con duración inválida
   */
  static createInvalidDurationPayload(
    platformIds: string[],
    durationOverride: number,
  ): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      duration: durationOverride,
    };
  }

  /**
   * Crea un payload con URL de imagen inválida
   */
  static createInvalidImageUrlPayload(
    platformIds: string[],
    imageUrlOverride: string,
  ): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      imageURL: imageUrlOverride,
    };
  }

  /**
   * Crea un payload con fecha de lanzamiento inválida
   */
  static createInvalidReleaseDatePayload(
    platformIds: string[],
    releaseDateOverride: string,
  ): IMoviePayload {
    return {
      ...this.createValidPayload(platformIds),
      releaseDate: releaseDateOverride,
    };
  }

  /**
   * Crea un payload con IDs de plataforma inválidos
   */
  static createInvalidPlatformIdsPayload(
    existingPlatformIds: string[],
    platformIdsOverride: unknown[],
  ): IMoviePayload {
    const basePayload = this.createValidPayload(existingPlatformIds);
    return {
      ...basePayload,
      platformIds: platformIdsOverride as string[],
    };
  }

  /**
   * Genera IDs de plataforma que no existen
   */
  static createNonExistentPlatformIds(): string[] {
    return [faker.string.uuid(), faker.string.uuid()];
  }

  /**
   * Crea un payload parcial para tests de campos faltantes
   */
  static createPartialPayload(
    fields: Partial<IMoviePayload>,
    platformIds: string[],
  ): PartialMoviePayloadType {
    const basePayload = this.createValidPayload(platformIds);
    return { ...basePayload, ...fields };
  }

  /**
   * Genera un título que exceda la longitud máxima
   */
  static generateLongTitle(): string {
    return 'a'.repeat(this.MAX_TITLE_LENGTH + 1);
  }

  /**
   * Genera un director que exceda la longitud máxima
   */
  static generateLongDirectorName(): string {
    return 'a'.repeat(this.MAX_DIRECTOR_LENGTH + 1);
  }

  /**
   * Obtiene los géneros válidos disponibles
   */
  static getValidGenres(): string[] {
    return [...this.VALID_GENRES];
  }

  /**
   * Obtiene las constantes de validación
   */
  static getValidationLimits(): {
    title: { max: number };
    director: { max: number };
    score: { min: number; max: number };
    duration: { min: number; max: number };
  } {
    return {
      title: { max: this.MAX_TITLE_LENGTH },
      director: { max: this.MAX_DIRECTOR_LENGTH },
      score: { min: this.MIN_SCORE, max: this.MAX_SCORE },
      duration: { min: this.MIN_DURATION, max: this.MAX_DURATION },
    };
  }

  /**
   * Crea una película en la base de datos y retorna su ID
   */
  static async createMovieInDatabase(
    app: INestApplication,
    moviePayload?: IMoviePayload,
  ): Promise<string> {
    // If no payload provided, create one with a default platform
    let payload = moviePayload;
    if (!payload) {
      // Import PlatformFactory to create a platform first
      const { PlatformFactory } = await import('./platform.factory');
      const platformId = await PlatformFactory.createPlatformInDatabase(app);
      payload = this.createValidPayload([platformId]);
    }

    const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

    if (res.status !== 201) {
      throw new Error(`Failed to create movie: ${JSON.stringify(res.body)}`);
    }

    return (res.body as { data: { id: string } }).data.id;
  }
}

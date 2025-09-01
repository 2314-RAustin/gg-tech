import { SUPPORTED_GENRES, GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { faker } from '@faker-js/faker';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '@core/infrastructure/app.module';
import { HttpGlobalFilter } from '@core/infrastructure/globals/filters';
import { DomainExceptionFilter } from '@core/infrastructure/globals/filters/domain-exception.filter';
import {
  TimeoutGlobalInterceptor,
  TransformGlobalInterceptor,
} from '@core/infrastructure/globals/interceptors';
import { ValidationGlobalPipe } from '@core/infrastructure/globals/pipes';
import { SUPPORTED_GENRES } from '@catalog/domain/movie/vos/genre.vo';

/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */

describe('Movie - Create (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  // Type for movie payload
  interface IMoviePayload {
    title: string;
    slug: string;
    directorName: string;
    imageURL: string;
    score: number;
    genre: GenreType;
    releaseDate: string;
    duration?: number;
    platformIds?: string[];
  }

  // Helper functions using Faker
  const createValidPayload = (): IMoviePayload => ({
    title: faker.lorem.words(2).substring(0, 50), // Ensure title is within limits
    slug: faker.lorem.slug(),
    directorName: faker.person.fullName(),
    imageURL: `https://${faker.internet.domainName()}/${faker.system.fileName()}.jpg`,
    score: faker.number.float({ min: 0, max: 10, multipleOf: 0.1 }),
    genre: faker.helpers.arrayElement(SUPPORTED_GENRES),
    releaseDate: faker.date
      .between({ from: '1990-01-01', to: '2025-12-31' })
      .toISOString()
      .split('T')[0],
    duration: faker.number.int({ min: 60, max: 300 }),
    // No incluimos platformIds por defecto para evitar problemas de validación
  });

  const createInvalidTitlePayload = (titleOverride: string): IMoviePayload => ({
    ...createValidPayload(),
    title: titleOverride,
  });

  const createInvalidSlugPayload = (slugOverride: string): IMoviePayload => ({
    ...createValidPayload(),
    slug: slugOverride,
  });

  const createInvalidDirectorPayload = (directorOverride: string): IMoviePayload => ({
    ...createValidPayload(),
    directorName: directorOverride,
  });

  const createInvalidImageUrlPayload = (imageUrlOverride: string): IMoviePayload => ({
    ...createValidPayload(),
    imageURL: imageUrlOverride,
  });

  const createInvalidScorePayload = (scoreOverride: number): IMoviePayload => ({
    ...createValidPayload(),
    score: scoreOverride,
  });

  const createInvalidGenrePayload = (genreOverride: string): IMoviePayload => ({
    ...createValidPayload(),
    genre: genreOverride as GenreType,
  });

  const createInvalidReleaseDatePayload = (releaseDateOverride: string): IMoviePayload => ({
    ...createValidPayload(),
    releaseDate: releaseDateOverride,
  });

  const createInvalidDurationPayload = (durationOverride: number): IMoviePayload => ({
    ...createValidPayload(),
    duration: durationOverride,
  });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalInterceptors(new TimeoutGlobalInterceptor(), new TransformGlobalInterceptor());

    app.useGlobalPipes(
      new ValidationGlobalPipe(),
      new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
    );

    app.useGlobalFilters(new HttpGlobalFilter(), new DomainExceptionFilter());

    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('Success Cases - Given valid movie information', () => {
    describe('When creating a movie with complete details', () => {
      it('Then successfully creates the movie with all provided information', async () => {
        // Given
        const payload = createValidPayload();

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
          id: expect.any(String),
          title: payload.title,
          slug: payload.slug,
          directorName: payload.directorName,
          imageURL: payload.imageURL,
          score: payload.score,
          genre: payload.genre,
          releaseDate: expect.any(String),
          duration: payload.duration,
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
          platforms: expect.any(Array),
        });

        expect(new Date(res.body.createdAt).toString()).not.toBe('Invalid Date');
        expect(new Date(res.body.updatedAt).toString()).not.toBe('Invalid Date');
      });

      it('Then successfully creates the movie without optional duration', async () => {
        // Given
        const payload = createValidPayload();
        delete payload.duration;

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(201);
        expect(res.body.duration).toBeUndefined();
      });

      it('Then successfully creates the movie without platform associations', async () => {
        // Given
        const payload = createValidPayload();
        delete payload.platformIds;

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(201);
        expect(res.body.platforms).toEqual([]);
      });
    });
  });

  describe('Error Cases - Given invalid movie title', () => {
    describe('When creating a movie with empty title', () => {
      it('Then rejects the creation due to missing title requirement', async () => {
        // Given
        const payload = createInvalidTitlePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('title');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe('title should not be empty');
      });
    });

    describe('When creating a movie with title too short', () => {
      it('Then rejects the creation due to insufficient title length', async () => {
        // Given
        const payload = createInvalidTitlePayload('A');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
      });
    });

    describe('When creating a movie with title too long', () => {
      it('Then rejects the creation due to excessive title length', async () => {
        // Given
        const longTitle = faker.lorem.words(30).substring(0, 101);
        const payload = createInvalidTitlePayload(longTitle);

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
      });
    });
  });

  describe('Error Cases - Given invalid movie slug', () => {
    describe('When creating a movie with empty slug', () => {
      it('Then rejects the creation due to missing slug requirement', async () => {
        // Given
        const payload = createInvalidSlugPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('slug');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe('slug should not be empty');
      });
    });
  });

  describe('Error Cases - Given invalid director information', () => {
    describe('When creating a movie with empty director name', () => {
      it('Then rejects the creation due to missing director requirement', async () => {
        // Given
        const payload = createInvalidDirectorPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('directorName');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'directorName should not be empty',
        );
      });
    });
  });

  describe('Error Cases - Given invalid movie poster image', () => {
    describe('When creating a movie with invalid image URL format', () => {
      it('Then rejects the creation due to malformed image URL', async () => {
        // Given
        const payload = createInvalidImageUrlPayload('not-a-valid-url');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('imageURL');
        expect(res.body.error.errors[0].constraints.isUrl).toBe('imageURL must be a URL address');
      });
    });

    describe('When creating a movie with empty image URL', () => {
      it('Then rejects the creation due to missing image URL requirement', async () => {
        // Given
        const payload = createInvalidImageUrlPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('imageURL');
        expect(res.body.error.errors[0].constraints.isUrl).toBe('imageURL must be a URL address');
      });
    });
  });

  describe('Error Cases - Given invalid movie rating score', () => {
    describe('When creating a movie with score below minimum', () => {
      it('Then rejects the creation due to score below acceptable range', async () => {
        // Given
        const payload = createInvalidScorePayload(-1);

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('score');
        expect(res.body.error.errors[0].constraints.min).toBe('score must not be less than 0');
      });
    });

    describe('When creating a movie with score above maximum', () => {
      it('Then rejects the creation due to score exceeding acceptable range', async () => {
        // Given
        const payload = createInvalidScorePayload(11);

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('score');
        expect(res.body.error.errors[0].constraints.max).toBe('score must not be greater than 10');
      });
    });
  });

  describe('Error Cases - Given invalid movie genre', () => {
    describe('When creating a movie with unsupported genre', () => {
      it('Then rejects the creation due to genre not being in supported categories', async () => {
        // Given
        const payload = createInvalidGenrePayload('InvalidGenre');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('genre');
        expect(res.body.error.errors[0].constraints.isIn).toContain('Genre must be one of:');
      });
    });

    describe('When creating a movie with empty genre', () => {
      it('Then rejects the creation due to missing genre requirement', async () => {
        // Given
        const payload = createInvalidGenrePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('genre');
        expect(res.body.error.errors[0].constraints.isIn).toContain('Genre must be one of:');
      });
    });
  });

  describe('Error Cases - Given invalid movie release date', () => {
    describe('When creating a movie with invalid date format', () => {
      it('Then rejects the creation due to malformed release date', async () => {
        // Given
        const payload = createInvalidReleaseDatePayload('not-a-date');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('releaseDate');
        expect(res.body.error.errors[0].constraints.isIso8601).toBe(
          'releaseDate must be a valid ISO 8601 date string',
        );
      });
    });

    describe('When creating a movie with empty release date', () => {
      it('Then rejects the creation due to missing release date requirement', async () => {
        // Given
        const payload = createInvalidReleaseDatePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('releaseDate');
        expect(res.body.error.errors[0].constraints.isIso8601).toBe(
          'releaseDate must be a valid ISO 8601 date string',
        );
      });
    });
  });

  describe('Error Cases - Given invalid movie duration', () => {
    describe('When creating a movie with duration below minimum', () => {
      it('Then rejects the creation due to unreasonably short duration', async () => {
        // Given
        const payload = createInvalidDurationPayload(0);

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('duration');
        expect(res.body.error.errors[0].constraints.min).toBe('duration must not be less than 1');
      });
    });

    describe('When creating a movie with duration above maximum', () => {
      it('Then rejects the creation due to unreasonably long duration', async () => {
        // Given
        const payload = createInvalidDurationPayload(700);

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('duration');
        expect(res.body.error.errors[0].constraints.max).toBe(
          'duration must not be greater than 600',
        );
      });
    });
  });

  describe('Error Cases - Given invalid platform associations', () => {
    describe('When creating a movie with invalid platform ID format', () => {
      it('Then rejects the creation due to malformed platform identifiers', async () => {
        // Given
        const payload = {
          ...createValidPayload(),
          platformIds: ['invalid-id', 123 as unknown as string, ''],
        };

        // When
        const res = await request(app.getHttpServer()).post('/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');

        const hasPlatformError = res.body.error.errors.some(
          (error: { field: string }) => error.field === 'platformIds',
        );
        expect(hasPlatformError).toBe(true);
      });
    });
  });
});

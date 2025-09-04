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

describe('Movie - Create (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  // Type for movie payload (complete with all fields)
  interface IMoviePayload {
    title: string;
    slug: string;
    directorName: string;
    imageURL: string;
    score: number;
    genre: GenreType;
    releaseDate: string;
    duration?: number;
    platformIds: string[];
  }

  // Types for validation error responses
  interface IValidationError {
    field: string;
    constraints: Record<string, string>;
  }

  interface IValidationErrorResponse {
    status: number;
    body: {
      error: {
        message: string;
        errors: IValidationError[];
      };
    };
  }

  interface IMovieResponse {
    status: number;
    body: {
      data: {
        id: string;
        title: string;
        slug: string;
        directorName: string;
        imageURL: string;
        score: number;
        genre: GenreType;
        releaseDate: string;
        duration?: number;
        createdAt: string;
        updatedAt: string;
        platforms: unknown[];
      };
    };
  }

  interface IErrorResponse {
    status: number;
    body: {
      message: string;
    };
  }

  // Type for partial payload used in delete operations
  interface IPartialMoviePayload extends Partial<IMoviePayload> {
    [key: string]: unknown;
  }

  // Helper functions for type-safe response handling
  const asValidationErrorResponse = (res: request.Response): IValidationErrorResponse => {
    return res as IValidationErrorResponse;
  };

  const asMovieResponse = (res: request.Response): IMovieResponse => {
    return res as IMovieResponse;
  };

  const asErrorResponse = (res: request.Response): IErrorResponse => {
    return res as IErrorResponse;
  };

  // Helper function to create platform
  const createPlatform = async (): Promise<string> => {
    const uniqueTitle = `${faker.lorem.word()}_${Date.now()}_${Math.random()}`; // Ensure unique title
    const platformData = {
      title: uniqueTitle,
      url: `https://${faker.internet.domainName()}/${faker.system.fileName()}.png`,
      countryOfOrigin: faker.helpers.arrayElement([
        'United States',
        'United Kingdom',
        'Canada',
        'Germany',
        'France',
        'Spain',
      ]),
      description: faker.lorem.paragraph({ min: 2, max: 4 }),
    };

    const res = await request(app.getHttpServer()).post('/catalog/platforms').send(platformData);

    if (res.status !== 201) {
      throw new Error(`Failed to create platform: ${JSON.stringify(res.body)}`);
    }

    return (res.body as { data: { id: string } }).data.id;
  };

  // Helper function to find validation error by field
  const findValidationError = (
    errors: IValidationError[],
    field: string,
  ): IValidationError | undefined => {
    return errors.find((err: IValidationError) => err.field === field);
  };

  // Helper functions using Faker
  const createValidPayload = async (): Promise<IMoviePayload> => {
    // Create platforms first
    const platformId1 = await createPlatform();
    const platformId2 = await createPlatform();

    return {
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
      platformIds: [platformId1, platformId2],
    };
  };

  // Helper functions for invalid payloads
  const createInvalidTitlePayload = async (titleOverride: string): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, title: titleOverride };
  };

  const createInvalidSlugPayload = async (slugOverride: string): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, slug: slugOverride };
  };

  const createInvalidDirectorPayload = async (directorOverride: string): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, directorName: directorOverride };
  };

  const createInvalidImageUrlPayload = async (imageUrlOverride: string): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, imageURL: imageUrlOverride };
  };

  const createInvalidScorePayload = async (scoreOverride: number): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, score: scoreOverride };
  };

  const createInvalidGenrePayload = async (genreOverride: string): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, genre: genreOverride as GenreType };
  };

  const createInvalidReleaseDatePayload = async (
    releaseDateOverride: string,
  ): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, releaseDate: releaseDateOverride };
  };

  const createInvalidDurationPayload = async (durationOverride: number): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, duration: durationOverride };
  };

  const createInvalidPlatformIdsPayload = async (
    platformIdsOverride: string[] | number[] | (string | number | null | undefined)[],
  ): Promise<IMoviePayload> => {
    const payload = await createValidPayload();
    return { ...payload, platformIds: platformIdsOverride as string[] };
  };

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

  describe('Given valid movie information', () => {
    describe('When attempting to create a movie with complete details', () => {
      it('Then the movie is successfully created with all provided information', async () => {
        // Given
        const payload = await createValidPayload();

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(201);
        const movieResponse = asMovieResponse(res);
        expect(movieResponse.body.data).toMatchObject({
          id: expect.any(String) as string,
          title: payload.title,
          slug: payload.slug,
          directorName: payload.directorName,
          imageURL: payload.imageURL,
          score: payload.score,
          genre: payload.genre,
          releaseDate: expect.any(String) as string,
          duration: payload.duration,
          createdAt: expect.any(String) as string,
          updatedAt: expect.any(String) as string,
          platforms: expect.any(Array) as unknown[],
        });

        expect(new Date(movieResponse.body.data.createdAt).toString()).not.toBe('Invalid Date');
        expect(new Date(movieResponse.body.data.updatedAt).toString()).not.toBe('Invalid Date');
        expect(movieResponse.body.data.platforms).toHaveLength(2);
      });

      it('Then the movie is successfully created without specifying duration', async () => {
        // Given
        const payload = await createValidPayload();
        delete payload.duration;

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(201);
        const movieResponse = asMovieResponse(res);
        expect(movieResponse.body.data.duration).toBeUndefined();
      });
    });
  });

  describe('Given invalid movie information', () => {
    describe('When trying to create a movie without a title', () => {
      it('Then the creation is rejected due to missing title requirement', async () => {
        // Given
        const payload = await createInvalidTitlePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        const validationResponse = asValidationErrorResponse(res);
        expect(validationResponse.body.error.message).toBe('Validation failed');
        expect(validationResponse.body.error.errors).toHaveLength(1);
        expect(validationResponse.body.error.errors[0].field).toBe('title');
        expect(validationResponse.body.error.errors[0].constraints.isNotEmpty).toBe(
          'title should not be empty',
        );
      });

      it('Then the creation is rejected due to title being too long', async () => {
        // Given
        const longTitle = 'a'.repeat(201); // Exceeds MAX_TITLE_LENGTH
        const payload = await createInvalidTitlePayload(longTitle);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        const errorResponse = asErrorResponse(res);
        expect(errorResponse.body.message).toContain('title');
      });

      it('Then the creation is rejected due to title containing forbidden characters', async () => {
        // Given
        const payload = await createInvalidTitlePayload('Movie Title #$%');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        const errorResponse = asErrorResponse(res);
        expect(errorResponse.body.message).toContain('title');
      });

      it('Then the creation is rejected due to title having extra spaces', async () => {
        // Given
        const payload = await createInvalidTitlePayload('  Movie Title  ');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        const errorResponse = asErrorResponse(res);
        expect(errorResponse.body.message).toContain('title');
      });
    });

    describe('When trying to create a movie without a slug', () => {
      it('Then the creation is rejected due to missing slug requirement', async () => {
        // Given
        const payload = await createInvalidSlugPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('slug');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe('slug should not be empty');
      });
    });

    describe('When trying to create a movie without a director name', () => {
      it('Then the creation is rejected due to missing director requirement', async () => {
        // Given
        const payload = await createInvalidDirectorPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('directorName');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'directorName should not be empty',
        );
      });
    });

    describe('When trying to create a movie with an invalid image reference', () => {
      it('Then the creation is rejected due to invalid image format', async () => {
        // Given
        const payload = await createInvalidImageUrlPayload('not-a-valid-url');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('imageURL');
        expect(res.body.error.errors[0].constraints.isUrl).toBe('imageURL must be a URL address');
      });

      it('Then the creation is rejected due to missing image reference', async () => {
        // Given
        const payload = await createInvalidImageUrlPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('imageURL');
        expect(res.body.error.errors[0].constraints.isUrl).toBe('imageURL must be a URL address');
      });
    });

    describe('When trying to create a movie with an invalid rating score', () => {
      it('Then the creation is rejected due to score being too low', async () => {
        // Given
        const payload = await createInvalidScorePayload(-1);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('score');
        expect(res.body.error.errors[0].constraints.min).toBe('score must not be less than 0');
      });

      it('Then the creation is rejected due to score being too high', async () => {
        // Given
        const payload = await createInvalidScorePayload(11);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('score');
        expect(res.body.error.errors[0].constraints.max).toBe('score must not be greater than 10');
      });
    });

    describe('When trying to create a movie with an invalid genre', () => {
      it('Then the creation is rejected due to unsupported genre category', async () => {
        // Given
        const payload = await createInvalidGenrePayload('InvalidGenre');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('genre');
        expect(res.body.error.errors[0].constraints.isIn).toContain('Genre must be one of:');
      });

      it('Then the creation is rejected due to missing genre category', async () => {
        // Given
        const payload = await createInvalidGenrePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('genre');
        expect(res.body.error.errors[0].constraints.isIn).toContain('Genre must be one of:');
      });
    });

    describe('When trying to create a movie with an invalid release date', () => {
      it('Then the creation is rejected due to incorrect date format', async () => {
        // Given
        const payload = await createInvalidReleaseDatePayload('not-a-date');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('releaseDate');
        expect(res.body.error.errors[0].constraints.isIso8601).toBe(
          'releaseDate must be a valid ISO 8601 date string',
        );
      });

      it('Then the creation is rejected due to missing release date', async () => {
        // Given
        const payload = await createInvalidReleaseDatePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('releaseDate');
        expect(res.body.error.errors[0].constraints.isIso8601).toBe(
          'releaseDate must be a valid ISO 8601 date string',
        );
      });
    });

    describe('When trying to create a movie with an invalid duration', () => {
      it('Then the creation is rejected due to duration being too short', async () => {
        // Given
        const payload = await createInvalidDurationPayload(0);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('duration');
        expect(res.body.error.errors[0].constraints.min).toBe('duration must not be less than 1');
      });

      it('Then the creation is rejected due to duration being too long', async () => {
        // Given
        const payload = await createInvalidDurationPayload(601);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('duration');
        expect(res.body.error.errors[0].constraints.max).toBe(
          'duration must not be greater than 600',
        );
      });
    });

    describe('When trying to create a movie without specifying platforms', () => {
      it('Then the creation is rejected due to missing platform associations', async () => {
        // Given
        const payload = await createInvalidPlatformIdsPayload([]);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('platformIds');
        expect(res.body.error.errors[0].constraints.arrayNotEmpty).toBe(
          'platformIds should not be empty',
        );
      });

      it('Then the creation is rejected due to invalid platform reference format', async () => {
        // Given
        const payload = await createInvalidPlatformIdsPayload([123, null, undefined]);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors[0].field).toBe('platformIds');
        expect(res.body.error.errors[0].constraints.isString).toBe(
          'each value in platformIds must be a string',
        );
      });

      it('Then the creation is rejected due to referencing non-existent platforms', async () => {
        // Given
        const platformId1 = faker.string.uuid();
        const platformId2 = faker.string.uuid();
        const nonExistentPlatformIds = [platformId1, platformId2];
        const payload = await createInvalidPlatformIdsPayload(nonExistentPlatformIds);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(409);
        const errorResponse = asErrorResponse(res);
        expect(errorResponse.body.message).toContain('platform');
        expect(errorResponse.body.message).toContain('do not exist');
      });

      it('Then the creation is rejected due to invalid platform reference format', async () => {
        // Given
        const payload = await createInvalidPlatformIdsPayload(['invalid-uuid-1', 'invalid-uuid-2']);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        expect(res.status).toBe(409);
        const errorResponse = asErrorResponse(res);
        expect(errorResponse.body.message).toContain('platform');
      });
    });

    // Helper function to test missing field validation
    const testMissingFieldValidation = async (fieldName: keyof IMoviePayload): Promise<void> => {
      const payload = await createValidPayload();
      const partialPayload: IPartialMoviePayload = { ...payload };
      delete partialPayload[fieldName];

      const res = await request(app.getHttpServer()).post('/catalog/movies').send(partialPayload);

      expect(res.status).toBe(400);
      const validationResponse = asValidationErrorResponse(res);
      expect(validationResponse.body.error.message).toBe('Validation failed');

      const errors = validationResponse.body.error.errors;
      const fieldError = findValidationError(errors, fieldName);
      expect(fieldError).toBeDefined();
    };

    describe('When trying to create a movie without essential information', () => {
      it('Then the creation is rejected due to missing title', async () => {
        await testMissingFieldValidation('title');
      });

      it('Then the creation is rejected due to missing rating score', async () => {
        await testMissingFieldValidation('score');
      });

      it('Then the creation is rejected due to missing genre category', async () => {
        await testMissingFieldValidation('genre');
      });

      it('Then the creation is rejected due to missing platform associations', async () => {
        await testMissingFieldValidation('platformIds');
      });
    });
  });
});

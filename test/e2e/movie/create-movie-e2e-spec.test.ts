import { GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import {
  TestApplicationFactory,
  MovieFactory,
  PlatformFactory,
  ResponseHelpers,
  IMoviePayload,
  IMovieResponse,
  PartialMoviePayloadType,
} from '../../support';

describe('Movie - Create (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  beforeAll(async () => {
    app = await TestApplicationFactory.createApplication();
  });

  afterAll(async () => {
    await TestApplicationFactory.closeSharedApplication();
  });

  describe('Given valid movie information', () => {
    describe('When attempting to create a movie with complete details', () => {
      it('Then the movie is successfully created with all provided information', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createValidPayload([platformId]);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const movieResponse = ResponseHelpers.expectSuccessResponse<IMovieResponse>(res, 201);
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
        });

        ResponseHelpers.expectValidISODate(movieResponse.body.data.createdAt);
        ResponseHelpers.expectValidISODate(movieResponse.body.data.updatedAt);
      });

      it('Then the movie is successfully created without specifying duration', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createValidPayloadWithoutDuration([platformId]);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const movieResponse = ResponseHelpers.expectSuccessResponse<IMovieResponse>(res, 201);
        expect(movieResponse.body.data.duration).toBeUndefined();
      });
    });
  });

  describe('Given invalid movie information', () => {
    describe('When trying to create a movie without a title', () => {
      it('Then the creation is rejected due to missing title requirement', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidTitlePayload([platformId], '');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'title');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'title',
        );
        expect(fieldError?.constraints.isNotEmpty).toBe('title should not be empty');
      });

      it('Then the creation is rejected due to title being too long', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const longTitle = 'a'.repeat(MovieFactory.getValidationLimits().title.max + 1);
        const payload = MovieFactory.createInvalidTitlePayload([platformId], longTitle);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 400);
        expect(res.body.message).toContain('title');
      });

      it('Then the creation is rejected due to title containing forbidden characters', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidTitlePayload([platformId], 'Movie Title #$%');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 400);
        expect(res.body.message).toContain('title');
      });

      it('Then the creation is rejected due to title having extra spaces', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidTitlePayload([platformId], '  Movie Title  ');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 400);
        expect(res.body.message).toContain('title');
      });
    });

    describe('When trying to create a movie without a slug', () => {
      it('Then the creation is rejected due to missing slug requirement', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidSlugPayload([platformId], '');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'slug');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'slug',
        );
        expect(fieldError?.constraints.isNotEmpty).toBe('slug should not be empty');
      });
    });

    describe('When trying to create a movie without a director name', () => {
      it('Then the creation is rejected due to missing director requirement', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidDirectorPayload([platformId], '');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'directorName',
        );
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'directorName',
        );
        expect(fieldError?.constraints.isNotEmpty).toBe('directorName should not be empty');
      });
    });

    describe('When trying to create a movie with an invalid image reference', () => {
      it('Then the creation is rejected due to invalid image format', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidImageUrlPayload([platformId], 'not-a-valid-url');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'imageURL');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'imageURL',
        );
        expect(fieldError?.constraints.isUrl).toBe('imageURL must be a URL address');
      });

      it('Then the creation is rejected due to missing image reference', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidImageUrlPayload([platformId], '');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'imageURL');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'imageURL',
        );
        expect(fieldError?.constraints.isUrl).toBe('imageURL must be a URL address');
      });
    });

    describe('When trying to create a movie with an invalid rating score', () => {
      it('Then the creation is rejected due to score being too low', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidScorePayload([platformId], -1);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'score');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'score',
        );
        expect(fieldError?.constraints.min).toBe('score must not be less than 0');
      });

      it('Then the creation is rejected due to score being too high', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidScorePayload([platformId], 11);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'score');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'score',
        );
        expect(fieldError?.constraints.max).toBe('score must not be greater than 10');
      });
    });

    describe('When trying to create a movie with an invalid genre', () => {
      it('Then the creation is rejected due to unsupported genre category', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidGenrePayload(
          [platformId],
          'InvalidGenre' as GenreType,
        );

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'genre');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'genre',
        );
        expect(fieldError?.constraints.isIn).toContain('Genre must be one of:');
      });

      it('Then the creation is rejected due to missing genre category', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidGenrePayload([platformId], '' as GenreType);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'genre');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'genre',
        );
        expect(fieldError?.constraints.isIn).toContain('Genre must be one of:');
      });
    });

    describe('When trying to create a movie with an invalid release date', () => {
      it('Then the creation is rejected due to incorrect date format', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidReleaseDatePayload([platformId], 'not-a-date');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'releaseDate',
        );
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'releaseDate',
        );
        expect(fieldError?.constraints.isIso8601).toBe(
          'releaseDate must be a valid ISO 8601 date string',
        );
      });

      it('Then the creation is rejected due to missing release date', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidReleaseDatePayload([platformId], '');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'releaseDate',
        );
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'releaseDate',
        );
        expect(fieldError?.constraints.isIso8601).toBe(
          'releaseDate must be a valid ISO 8601 date string',
        );
      });
    });

    describe('When trying to create a movie with an invalid duration', () => {
      it('Then the creation is rejected due to duration being too short', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const payload = MovieFactory.createInvalidDurationPayload([platformId], 0);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'duration');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'duration',
        );
        expect(fieldError?.constraints.min).toBe('duration must not be less than 1');
      });

      it('Then the creation is rejected due to duration being too long', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const limits = MovieFactory.getValidationLimits();
        const payload = MovieFactory.createInvalidDurationPayload(
          [platformId],
          limits.duration.max + 1,
        );

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'duration');
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'duration',
        );
        expect(fieldError?.constraints.max).toBe(
          `duration must not be greater than ${limits.duration.max}`,
        );
      });
    });

    describe('When trying to create a movie without specifying platforms', () => {
      it('Then the creation is rejected due to missing platform associations', async () => {
        // Given
        const payload = MovieFactory.createInvalidPlatformIdsPayload([], []);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'platformIds',
        );
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'platformIds',
        );
        expect(fieldError?.constraints.arrayNotEmpty).toBe('platformIds should not be empty');
      });

      it('Then the creation is rejected due to invalid platform reference format', async () => {
        // Given
        const payload = MovieFactory.createInvalidPlatformIdsPayload([], [
          123,
          null,
          undefined,
        ] as unknown as string[]);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'platformIds',
        );
        const fieldError = ResponseHelpers.findValidationError(
          validationResponse.body.error.errors,
          'platformIds',
        );
        expect(fieldError?.constraints.isString).toBe('each value in platformIds must be a string');
      });

      it('Then the creation is rejected due to referencing non-existent platforms', async () => {
        // Given
        const nonExistentPlatformIds = MovieFactory.createNonExistentPlatformIds();
        const payload = MovieFactory.createInvalidPlatformIdsPayload([], nonExistentPlatformIds);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 409);
        expect(res.body.message).toContain('platform');
        expect(res.body.message).toContain('do not exist');
      });

      it('Then the creation is rejected due to invalid platform reference format', async () => {
        // Given
        const invalidUuids = ['invalid-uuid-1', 'invalid-uuid-2'];
        const payload = MovieFactory.createInvalidPlatformIdsPayload([], invalidUuids);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/movies').send(payload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 409);
        expect(res.body.message).toContain('platform');
      });
    });

    // Helper function to test missing field validation
    const testMissingFieldValidation = async (fieldName: keyof IMoviePayload): Promise<void> => {
      const platformId = await PlatformFactory.createPlatformInDatabase(app);
      const payload = MovieFactory.createValidPayload([platformId]);
      const partialPayload: PartialMoviePayloadType = { ...payload };
      delete partialPayload[fieldName];

      const res = await request(app.getHttpServer()).post('/catalog/movies').send(partialPayload);

      const validationResponse = ResponseHelpers.expectValidationErrorResponse(res);
      const fieldError = ResponseHelpers.findValidationError(
        validationResponse.body.error.errors,
        fieldName,
      );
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

import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import {
  TestApplicationFactory,
  MovieFactory,
  PlatformFactory,
  ResponseHelpers,
} from '../../support';

describe('Movie - Retrieve (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  beforeAll(async () => {
    app = await TestApplicationFactory.createApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Given an existing movie in the catalog', () => {
    describe('When retrieving movie information without platform details', () => {
      it('Then returns the movie data with basic information only', async () => {
        // Given
        const movieId = await MovieFactory.createMovieInDatabase(app);

        // When
        const res = await request(app.getHttpServer())
          .get(`/catalog/movies/${movieId}`)
          .query({ includePlatforms: false });

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse(res, 200);
        const movieData = successResponse.body.data as {
          id: string;
          title: string;
          platforms?: unknown[];
        };

        expect(movieData).toMatchObject({
          id: movieId,
          title: expect.any(String) as string,
          directorName: expect.any(String) as string,
          score: expect.any(Number) as number,
          platformIds: expect.any(Array) as string[],
        });

        // Should not include platform details
        expect(movieData.platforms).toBeUndefined();
      });
    });

    describe('When retrieving movie information with complete platform details', () => {
      it('Then returns the movie data including full platform information', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const moviePayload = MovieFactory.createValidPayload([platformId]);
        moviePayload.platformIds = [platformId];

        const movieId = await MovieFactory.createMovieInDatabase(app, moviePayload);

        // When
        const res = await request(app.getHttpServer())
          .get(`/catalog/movies/${movieId}`)
          .query({ includePlatforms: true });

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse(res, 200);
        expect(successResponse.body.data).toMatchObject({
          id: movieId,
          title: expect.any(String) as string,
          directorName: expect.any(String) as string,
          score: expect.any(Number) as number,
          platformIds: [platformId],
          platforms: expect.any(Array) as unknown[],
        });

        // Verify platform details are included
        const movieData = successResponse.body.data as { platforms: unknown[] };
        expect(movieData.platforms).toHaveLength(1);
        expect(movieData.platforms[0]).toMatchObject({
          id: platformId,
          title: expect.any(String) as string,
        });
      });
    });

    describe('When retrieving movie information without specifying platform preferences', () => {
      it('Then returns the movie data with basic information by default', async () => {
        // Given
        const movieId = await MovieFactory.createMovieInDatabase(app);

        // When
        const res = await request(app.getHttpServer()).get(`/catalog/movies/${movieId}`);

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse(res, 200);
        const movieData = successResponse.body.data as {
          id: string;
          title: string;
          platforms?: unknown[];
        };

        expect(movieData).toMatchObject({
          id: movieId,
          title: expect.any(String) as string,
        });

        // Should not include platform details by default
        expect(movieData.platforms).toBeUndefined();
      });
    });
  });

  describe('Given a movie reference that does not exist in the catalog', () => {
    describe('When attempting to retrieve a non-existent movie', () => {
      it('Then returns an error indicating the movie cannot be found', async () => {
        // Given
        const nonExistentMovieId = '550e8400-e29b-41d4-a716-446655440000';

        // When
        const res = await request(app.getHttpServer()).get(`/catalog/movies/${nonExistentMovieId}`);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 404);
        expect(res.body.message).toContain('Movie');
        expect(res.body.message).toContain('not found');
      });
    });

    describe('When attempting to retrieve a movie with invalid identifier format', () => {
      it('Then returns an error indicating the movie cannot be found', async () => {
        // Given
        const invalidId = 'invalid-id';

        // When
        const res = await request(app.getHttpServer()).get(`/catalog/movies/${invalidId}`);

        // Then
        expect(res.status).toBe(404);
      });
    });
  });
});

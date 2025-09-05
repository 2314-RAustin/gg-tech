import { GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import {
  TestApplicationFactory,
  MovieFactory,
  PlatformFactory,
  ResponseHelpers,
  IUpdateMoviePayload,
  IUpdateMovieResponse,
} from '../../support';

describe('Movie - Update (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  beforeAll(async () => {
    app = await TestApplicationFactory.createApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Given an existing movie in the catalog', () => {
    describe('When updating basic movie information', () => {
      it('Then the movie is successfully updated with the new information', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const movieId = await MovieFactory.createMovieInDatabase(
          app,
          MovieFactory.createValidPayload([platformId]),
        );

        const updatePayload: IUpdateMoviePayload = {
          title: 'Updated Movie Title',
          directorName: 'Updated Director',
          score: 9.5,
          genre: 'Science Fiction' as GenreType,
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse<IUpdateMovieResponse>(
          res,
          200,
        );
        expect(successResponse.body.data).toMatchObject({
          id: movieId,
          title: updatePayload.title,
          directorName: updatePayload.directorName,
          score: updatePayload.score,
          genre: updatePayload.genre,
          updatedAt: expect.any(String) as string,
        });

        // Verify updatedAt is different from createdAt
        expect(new Date(successResponse.body.data.updatedAt).getTime()).toBeGreaterThan(
          new Date(successResponse.body.data.createdAt).getTime(),
        );
      });

      it('Then only the specified fields are updated while others remain unchanged', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const originalPayload = MovieFactory.createValidPayload([platformId]);
        const movieId = await MovieFactory.createMovieInDatabase(app, originalPayload);

        const updatePayload: IUpdateMoviePayload = {
          title: 'Only Title Updated',
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse<IUpdateMovieResponse>(
          res,
          200,
        );
        expect(successResponse.body.data).toMatchObject({
          id: movieId,
          title: updatePayload.title, // Updated
          directorName: originalPayload.directorName, // Unchanged
          score: originalPayload.score, // Unchanged
          genre: originalPayload.genre, // Unchanged
          slug: originalPayload.slug, // Unchanged
        });
      });
    });

    describe('When updating platform associations', () => {
      it('Then the movie is associated with the new platforms', async () => {
        // Given
        const [platform1, platform2, platform3] = await Promise.all([
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
        ]);

        const movieId = await MovieFactory.createMovieInDatabase(
          app,
          MovieFactory.createValidPayload([platform1]),
        );

        const updatePayload: IUpdateMoviePayload = {
          platformIds: [platform2, platform3],
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse<IUpdateMovieResponse>(
          res,
          200,
        );
        expect(successResponse.body.data.platforms).toHaveLength(2);
        expect(successResponse.body.data.platforms).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: platform2 }),
            expect.objectContaining({ id: platform3 }),
          ]),
        );
      });

      it('Then the movie can be updated to use a different set of platforms', async () => {
        // Given
        const [platform1, platform2, platform3, platform4] = await Promise.all([
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
        ]);

        const movieId = await MovieFactory.createMovieInDatabase(
          app,
          MovieFactory.createValidPayload([platform1, platform2]),
        );

        const updatePayload: IUpdateMoviePayload = {
          platformIds: [platform3, platform4],
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse<IUpdateMovieResponse>(
          res,
          200,
        );
        expect(successResponse.body.data.platforms).toHaveLength(2);
        expect(successResponse.body.data.platforms).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: platform3 }),
            expect.objectContaining({ id: platform4 }),
          ]),
        );

        // Verify old platforms are no longer associated
        expect(successResponse.body.data.platforms).not.toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: platform1 }),
            expect.objectContaining({ id: platform2 }),
          ]),
        );
      });
    });

    describe('When updating both basic information and platform associations', () => {
      it('Then both types of updates are applied successfully', async () => {
        // Given
        const [platform1, platform2, platform3] = await Promise.all([
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
          PlatformFactory.createPlatformInDatabase(app),
        ]);

        const movieId = await MovieFactory.createMovieInDatabase(
          app,
          MovieFactory.createValidPayload([platform1]),
        );

        const updatePayload: IUpdateMoviePayload = {
          title: 'Updated Title and Platforms',
          score: 8.7,
          platformIds: [platform2, platform3],
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        const successResponse = ResponseHelpers.expectSuccessResponse<IUpdateMovieResponse>(
          res,
          200,
        );
        expect(successResponse.body.data).toMatchObject({
          id: movieId,
          title: updatePayload.title,
          score: updatePayload.score,
        });

        expect(successResponse.body.data.platforms).toHaveLength(2);
        expect(successResponse.body.data.platforms).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: platform2 }),
            expect.objectContaining({ id: platform3 }),
          ]),
        );
      });
    });
  });

  describe('Given invalid update data', () => {
    describe('When attempting to update with a duplicate title', () => {
      it('Then the update is rejected due to title conflict', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const [, movie2Id] = await Promise.all([
          MovieFactory.createMovieInDatabase(app, {
            ...MovieFactory.createValidPayload([platformId]),
            title: 'Existing Movie Title',
          }),
          MovieFactory.createMovieInDatabase(app, {
            ...MovieFactory.createValidPayload([platformId]),
            title: 'Another Movie Title',
          }),
        ]);

        const updatePayload: IUpdateMoviePayload = {
          title: 'Existing Movie Title', // Trying to use the title of movie1
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movie2Id}`)
          .send(updatePayload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 409);
        expect(res.body.message).toContain('title');
        expect(res.body.message).toContain('already exists');
      });
    });

    describe('When attempting to update with non-existent platforms', () => {
      it('Then the update is rejected due to invalid platform references', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const movieId = await MovieFactory.createMovieInDatabase(
          app,
          MovieFactory.createValidPayload([platformId]),
        );

        const nonExistentPlatformIds = [
          '550e8400-e29b-41d4-a716-446655440000',
          '550e8400-e29b-41d4-a716-446655440001',
        ];

        const updatePayload: IUpdateMoviePayload = {
          platformIds: nonExistentPlatformIds,
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 409);
        expect(res.body.message).toContain('platform');
        expect(res.body.message).toContain('do not exist');
      });
    });

    describe('When attempting to update with empty platform list', () => {
      it('Then the update is rejected as movies require at least one platform', async () => {
        // Given
        const platformId = await PlatformFactory.createPlatformInDatabase(app);
        const movieId = await MovieFactory.createMovieInDatabase(
          app,
          MovieFactory.createValidPayload([platformId]),
        );

        const updatePayload: IUpdateMoviePayload = {
          platformIds: [],
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${movieId}`)
          .send(updatePayload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 409);
        expect(res.body.message).toContain('platform');
      });
    });
  });

  describe('Given a non-existent movie', () => {
    describe('When attempting to update the movie', () => {
      it('Then the update is rejected with a not found error', async () => {
        // Given
        const nonExistentMovieId = '550e8400-e29b-41d4-a716-446655440000';
        const updatePayload: IUpdateMoviePayload = {
          title: 'This should fail',
        };

        // When
        const res = await request(app.getHttpServer())
          .put(`/catalog/movies/${nonExistentMovieId}`)
          .send(updatePayload);

        // Then
        ResponseHelpers.expectBusinessErrorResponse(res, 404);
        expect(res.body.message).toContain('Movie');
        expect(res.body.message).toContain('not found');
      });
    });
  });
});

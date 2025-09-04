import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { TestApplicationFactory, CatalogObjectMother, ResponseHelpers } from '../../support';

describe('Object Mother Pattern Demo (E2E)', () => {
  let app: INestApplication;
  let catalogMother: CatalogObjectMother;

  beforeAll(async () => {
    app = await TestApplicationFactory.createApplication();
    catalogMother = new CatalogObjectMother(app);
  });

  afterAll(async () => {
    await TestApplicationFactory.closeSharedApplication();
  });

  describe('Complete Catalog Scenarios', () => {
    it('should create a complete new streaming platform scenario', async () => {
      // Create complete scenario with platform and initial catalog
      const scenario = await catalogMother.createNewStreamingPlatformScenario();

      // Verify platform created
      expect(scenario.platform.id).toBeDefined();
      expect(scenario.platform.payload.title).toContain('Streaming');
      expect(scenario.platform.payload.description).toContain('ultimate streaming experience');

      // Verify varied catalog created
      expect(scenario.movies).toHaveLength(5);
      expect(scenario.movies.map((m) => m.payload.genre)).toEqual(
        expect.arrayContaining(['Action', 'Drama', 'Adventure', 'Horror', 'Romance']),
      );

      // Verify all movies belong to the platform
      for (const movie of scenario.movies) {
        expect(movie.payload.platformIds).toContain(scenario.platform.id);
      }
    });

    it('should create an independent film festival scenario', async () => {
      const scenario = await catalogMother.createIndependentFilmFestivalScenario();

      // Verify specialized platform
      expect(scenario.platform.payload.title).toBe('IndieFlix Festival');
      expect(scenario.platform.payload.countryOfOrigin).toBe('United States');

      // Verify independent films
      expect(scenario.movies).toHaveLength(3);
      expect(scenario.movies.every((m) => m.payload.score >= 6.0)).toBe(true);
      expect(scenario.movies.every((m) => m.payload.score <= 8.9)).toBe(true);
    });

    it('should create a classic cinema library', async () => {
      const scenario = await catalogMother.createClassicCinemaLibraryScenario();

      // Verify classics platform
      expect(scenario.platform.payload.title).toBe('ClassicCinema Archive');
      expect(scenario.platform.payload.launchDate).toBe('1995-03-15');

      // Verify classic films
      expect(scenario.movies).toHaveLength(3);
      for (const movie of scenario.movies) {
        const releaseYear = parseInt(movie.payload.releaseDate.split('-')[0]);
        expect(releaseYear).toBeGreaterThanOrEqual(1940);
        expect(releaseYear).toBeLessThanOrEqual(1970);
      }
    });

    it('should create coherent multi-platform content', async () => {
      const scenario = await catalogMother.createMultiPlatformContentScenario();

      // Verify multiple platforms
      expect(scenario.platforms).toHaveLength(3);
      expect(scenario.platforms.map((p) => p.payload.title)).toEqual(
        expect.arrayContaining(['StreamMax Pro', 'VideoStream Plus', 'WatchHub Live']),
      );

      // Verify shared movies
      expect(scenario.sharedMovies).toHaveLength(3);

      // The first movie should be on all platforms
      const blockbuster = scenario.sharedMovies[0];
      expect(blockbuster.payload.platformIds).toHaveLength(3);

      // Verify movies have logical distribution
      const totalPlatformReferences = scenario.sharedMovies.reduce(
        (total, movie) => total + movie.payload.platformIds.length,
        0,
      );
      expect(totalPlatformReferences).toBeGreaterThanOrEqual(6); // At least 6 references
    });
  });

  describe('Object Mother vs Factory Advantages', () => {
    it('Object Mother creates coherent object families', async () => {
      const streamingScenario = await catalogMother.createNewStreamingPlatformScenario();

      // Object Mothers guarantee coherence between related objects
      const platform = streamingScenario.platform;
      const movies = streamingScenario.movies;

      // All movies are related to the platform
      movies.forEach((movie) => {
        expect(movie.payload.platformIds).toContain(platform.id);
      });

      // Data is coherent for the business context
      expect(platform.payload.title).toContain('Streaming');
      expect(platform.payload.description).toContain('streaming experience');

      // Movies have appropriate variety for a general platform
      const genres = movies.map((m) => m.payload.genre);
      expect(genres).toContain('Action'); // Blockbusters
      expect(genres).toContain('Drama'); // Serious content
      expect(genres).toContain('Adventure'); // Family content
    });

    it('Factory vs Object Mother: purpose comparison', async () => {
      // Factory: Create individual valid objects
      // Object Mother: Create complete business scenarios

      const independentScenario = await catalogMother.createIndependentFilmFestivalScenario();

      // Object Mother understands business context
      expect(independentScenario.platform.payload.title).toBe('IndieFlix Festival');
      expect(independentScenario.platform.payload.description).toContain('independent films');

      // Movies are appropriate for an independent festival
      independentScenario.movies.forEach((movie) => {
        expect(['Drama', 'Thriller']).toContain(movie.payload.genre);
        expect(movie.payload.duration).toBeLessThanOrEqual(150); // Shorter films typical of independent cinema
      });
    });
  });

  describe('Advanced Use Cases', () => {
    it('should be able to combine multiple scenarios', async () => {
      // Create multiple independent scenarios
      const [streamingScenario, classicScenario] = await Promise.all([
        catalogMother.createNewStreamingPlatformScenario(),
        catalogMother.createClassicCinemaLibraryScenario(),
      ]);

      // Verify they are completely independent
      expect(streamingScenario.platform.id).not.toBe(classicScenario.platform.id);

      // But both are valid and coherent
      expect(streamingScenario.movies.length).toBeGreaterThan(0);
      expect(classicScenario.movies.length).toBeGreaterThan(0);

      // Different content approaches
      const streamingGenres = streamingScenario.movies.map((m) => m.payload.genre);
      const classicGenres = classicScenario.movies.map((m) => m.payload.genre);

      expect(streamingGenres).toContain('Action'); // Modern content
      expect(classicGenres).toContain('Western'); // Classic genres
    });

    it('should facilitate complex integration tests', async () => {
      const multiPlatformScenario = await catalogMother.createMultiPlatformContentScenario();

      // Find movie that is on multiple platforms
      const multiPlatformMovie = multiPlatformScenario.sharedMovies.find(
        (movie) => movie.payload.platformIds.length > 1,
      );

      expect(multiPlatformMovie).toBeDefined();

      // Verify the movie can be found from any platform
      for (const platformId of multiPlatformMovie!.payload.platformIds) {
        const response = await request(app.getHttpServer())
          .get(`/catalog/movies/${multiPlatformMovie!.id}`)
          .expect(200);

        const successResponse = ResponseHelpers.expectSuccessResponse(response, 200);
        const movieData = successResponse.body.data as { platformIds: string[] };
        expect(movieData.platformIds).toContain(platformId);
      }
    });
  });
});

import { faker } from '@faker-js/faker';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { MovieFactory, PlatformFactory } from '../factories';
import { IMoviePayload, IPlatformPayload } from '../types';

/**
 * Object Mother para crear escenarios completos de catálogo de películas
 * Maneja la creación de familias de objetos relacionados con datos coherentes
 */
export class CatalogObjectMother {
  constructor(private readonly app: INestApplication) {}

  /**
   * Escenario: Plataforma de streaming nueva con catálogo inicial
   */
  async createNewStreamingPlatformScenario(): Promise<{
    platform: { id: string; payload: IPlatformPayload };
    movies: { id: string; payload: IMoviePayload }[];
  }> {
    // Crear plataforma de streaming usando el factory confiable
    const platformId = await PlatformFactory.createPlatformInDatabase(this.app);
    const platformPayload = PlatformFactory.createValidPayload();
    platformPayload.title = `${faker.company.name()} Streaming`;
    platformPayload.description = `${platformPayload.title} - The ultimate streaming experience with thousands of movies and series.`;

    // Crear catálogo inicial de películas variadas
    const movieScenarios = [
      this.createBlockbusterActionMovie([platformId]),
      this.createIndependentDrama([platformId]),
      this.createFamilyAnimation([platformId]),
      this.createClassicHorror([platformId]),
      this.createRomanticComedy([platformId]),
    ];

    const movies: { id: string; payload: IMoviePayload }[] = [];
    for (const moviePayload of movieScenarios) {
      const movieResponse = await request(this.app.getHttpServer())
        .post('/catalog/movies')
        .send(moviePayload);

      movies.push({
        id: movieResponse.body.data.id as string,
        payload: moviePayload,
      });
    }

    return {
      platform: { id: platformId, payload: platformPayload },
      movies,
    };
  }

  /**
   * Escenario: Festival de cine independiente
   */
  async createIndependentFilmFestivalScenario(): Promise<{
    platform: { id: string; payload: IPlatformPayload };
    movies: { id: string; payload: IMoviePayload }[];
  }> {
    // Crear plataforma especializada en cine independiente usando factory confiable
    const platformId = await PlatformFactory.createPlatformInDatabase(this.app);
    const platformPayload = PlatformFactory.createValidPayload();
    platformPayload.title = 'IndieFlix Festival';
    platformPayload.description =
      'Curated collection of independent films from emerging filmmakers worldwide.';
    platformPayload.countryOfOrigin = 'United States';

    // Crear películas independientes con directores emergentes
    const movieScenarios = [
      this.createArtHouseDrama([platformId]),
      this.createExperimentalThriller([platformId]),
      this.createDocumentaryStyle([platformId]),
    ];

    const movies: { id: string; payload: IMoviePayload }[] = [];
    for (const moviePayload of movieScenarios) {
      const movieResponse = await request(this.app.getHttpServer())
        .post('/catalog/movies')
        .send(moviePayload);

      movies.push({
        id: movieResponse.body.data.id as string,
        payload: moviePayload,
      });
    }

    return {
      platform: { id: platformId, payload: platformPayload },
      movies,
    };
  }

  /**
   * Escenario: Biblioteca de clásicos cinematográficos
   */
  async createClassicCinemaLibraryScenario(): Promise<{
    platform: { id: string; payload: IPlatformPayload };
    movies: { id: string; payload: IMoviePayload }[];
  }> {
    // Crear plataforma de clásicos usando factory confiable
    const platformId = await PlatformFactory.createPlatformInDatabase(this.app);
    const platformPayload = PlatformFactory.createValidPayload();
    platformPayload.title = 'ClassicCinema Archive';
    platformPayload.description =
      'The definitive collection of cinema classics from the golden age of movies.';
    platformPayload.launchDate = '1995-03-15'; // Plataforma establecida hace tiempo

    // Crear películas clásicas
    const movieScenarios = [
      this.createGoldenAgeClassic([platformId]),
      this.createFilmNoirClassic([platformId]),
      this.createWesternClassic([platformId]),
    ];

    const movies: { id: string; payload: IMoviePayload }[] = [];
    for (const moviePayload of movieScenarios) {
      const movieResponse = await request(this.app.getHttpServer())
        .post('/catalog/movies')
        .send(moviePayload);

      movies.push({
        id: movieResponse.body.data.id as string,
        payload: moviePayload,
      });
    }

    return {
      platform: { id: platformId, payload: platformPayload },
      movies,
    };
  }

  /**
   * Escenario: Plataforma multiplataforma con contenido variado
   */
  async createMultiPlatformContentScenario(): Promise<{
    platforms: { id: string; payload: IPlatformPayload }[];
    sharedMovies: { id: string; payload: IMoviePayload }[];
  }> {
    // Crear múltiples plataformas usando factory confiable
    const platformId1 = await PlatformFactory.createPlatformInDatabase(this.app);
    const platformId2 = await PlatformFactory.createPlatformInDatabase(this.app);
    const platformId3 = await PlatformFactory.createPlatformInDatabase(this.app);

    const netflix = PlatformFactory.createValidPayload();
    netflix.title = 'StreamMax Pro';
    netflix.description = 'Premium streaming with exclusive content.';

    const amazon = PlatformFactory.createValidPayload();
    amazon.title = 'VideoStream Plus';
    amazon.description = 'Unlimited movies and series with Prime benefits.';

    const hulu = PlatformFactory.createValidPayload();
    hulu.title = 'WatchHub Live';
    hulu.description = 'Live TV and on-demand streaming combined.';

    const platformIds = [platformId1, platformId2, platformId3];
    const platforms = [
      { id: platformIds[0], payload: netflix },
      { id: platformIds[1], payload: amazon },
      { id: platformIds[2], payload: hulu },
    ];

    // Crear películas que están en múltiples plataformas
    const movieScenarios = [
      this.createBlockbusterActionMovie(platformIds), // En todas las plataformas
      this.createPopularComedy([platformIds[0], platformIds[1]]), // Solo en 2
      this.createExclusiveContent([platformIds[2]]), // Exclusivo de una
    ];

    const sharedMovies: { id: string; payload: IMoviePayload }[] = [];
    for (const moviePayload of movieScenarios) {
      const movieResponse = await request(this.app.getHttpServer())
        .post('/catalog/movies')
        .send(moviePayload);

      sharedMovies.push({
        id: movieResponse.body.data.id as string,
        payload: moviePayload,
      });
    }

    return {
      platforms,
      sharedMovies,
    };
  }

  // Métodos privados para crear tipos específicos de películas

  private createBlockbusterActionMovie(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()} ${faker.number.int({ min: 2, max: 5 })}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Action';
    payload.score = faker.number.float({ min: 7.5, max: 9.5, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 120, max: 180 });
    payload.directorName = faker.helpers.arrayElement([
      'Michael Bay',
      'Christopher Nolan',
      'James Cameron',
      'Denis Villeneuve',
    ]);
    return payload;
  }

  private createIndependentDrama(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Drama';
    payload.score = faker.number.float({ min: 6.0, max: 8.5, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 90, max: 140 });
    payload.directorName = `${faker.person.firstName()} ${faker.person.lastName()}`;
    return payload;
  }

  private createFamilyAnimation(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.animal.type()} Adventure`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Adventure';
    payload.score = faker.number.float({ min: 7.0, max: 9.0, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 80, max: 120 });
    payload.directorName = faker.helpers.arrayElement([
      'John Lasseter',
      'Pete Docter',
      'Brad Bird',
      'Rich Moore',
    ]);
    return payload;
  }

  private createClassicHorror(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()} of ${faker.location.city()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Horror';
    payload.score = faker.number.float({ min: 6.5, max: 8.0, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 90, max: 130 });
    payload.releaseDate = faker.date
      .between({ from: '1980-01-01', to: '2000-12-31' })
      .toISOString()
      .split('T')[0];
    return payload;
  }

  private createRomanticComedy(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} in ${faker.location.city()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Romance';
    payload.score = faker.number.float({ min: 6.0, max: 8.5, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 95, max: 125 });
    return payload;
  }

  private createArtHouseDrama(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Drama';
    payload.score = faker.number.float({ min: 7.0, max: 8.8, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 100, max: 150 });
    payload.directorName = `${faker.person.firstName()} ${faker.person.lastName()}`;
    return payload;
  }

  private createExperimentalThriller(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Thriller';
    payload.score = faker.number.float({ min: 6.5, max: 8.2, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 85, max: 115 });
    return payload;
  }

  private createDocumentaryStyle(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} Truth: ${faker.word.noun()} Exposed`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Drama'; // No tenemos Documentary en el enum
    payload.score = faker.number.float({ min: 7.2, max: 8.9, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 90, max: 130 });
    return payload;
  }

  private createGoldenAgeClassic(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Drama';
    payload.score = faker.number.float({ min: 8.0, max: 9.5, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 90, max: 140 });
    payload.releaseDate = faker.date
      .between({ from: '1940-01-01', to: '1960-12-31' })
      .toISOString()
      .split('T')[0];
    return payload;
  }

  private createFilmNoirClassic(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Mystery';
    payload.score = faker.number.float({ min: 7.5, max: 9.0, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 80, max: 120 });
    payload.releaseDate = faker.date
      .between({ from: '1940-01-01', to: '1955-12-31' })
      .toISOString()
      .split('T')[0];
    return payload;
  }

  private createWesternClassic(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()} of the West`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Western';
    payload.score = faker.number.float({ min: 7.0, max: 8.8, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 100, max: 160 });
    payload.releaseDate = faker.date
      .between({ from: '1950-01-01', to: '1970-12-31' })
      .toISOString()
      .split('T')[0];
    return payload;
  }

  private createPopularComedy(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `${faker.word.adjective()} ${faker.word.noun()} Comedy`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = 'Comedy';
    payload.score = faker.number.float({ min: 6.5, max: 8.0, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 90, max: 120 });
    return payload;
  }

  private createExclusiveContent(platformIds: string[]): IMoviePayload {
    const payload = MovieFactory.createValidPayload(platformIds);
    payload.title = `EXCLUSIVE: ${faker.word.adjective()} ${faker.word.noun()}`;
    payload.slug = faker.helpers.slugify(payload.title).toLowerCase();
    payload.genre = faker.helpers.arrayElement(['Drama', 'Thriller', 'Action']);
    payload.score = faker.number.float({ min: 7.5, max: 9.2, fractionDigits: 1 });
    payload.duration = faker.number.int({ min: 110, max: 150 });
    return payload;
  }
}

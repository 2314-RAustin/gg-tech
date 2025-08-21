import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { AppModule } from '@core/infrastructure/app.module';
import { HttpGlobalFilter } from '@core/infrastructure/globals/filters';
import { DomainExceptionFilter } from '@core/infrastructure/globals/filters/domain-exception.filter';
import {
  TimeoutGlobalInterceptor,
  TransformGlobalInterceptor,
} from '@core/infrastructure/globals/interceptors';
import { ValidationGlobalPipe } from '@core/infrastructure/globals/pipes';

describe('Platform - Create (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;
  const ts = Date.now();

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

  describe('Given a valid payload', () => {
    describe('When POST /catalog/platforms', () => {
      it('Then returns 201 with the created platform', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);
        expect(res.status).toBe(201);

        // Then
        expect(res.body).toMatchObject({
          data: {
            id: expect.any(String),
            title: payload.title,
            iconURL: payload.url,
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
          },
          statusCode: 201,
          timestamp: expect.any(String),
          path: '/catalog/platforms',
          errors: {},
        });

        expect(new Date(res.body.data.createdAt).toString()).not.toBe('Invalid Date');
        expect(new Date(res.body.data.updatedAt).toString()).not.toBe('Invalid Date');
      });
    });
  });

  describe('Given an invalid title', () => {
    describe('When POST /catalog/platforms with empty title', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: '',
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('title');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Platform title cannot be empty',
        );
      });
    });

    describe('When POST /catalog/platforms with title too short', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: 'A',
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('title');
        expect(res.body.error.errors[0].constraints.isLength).toBe(
          'Platform title must be between 2 and 100 characters',
        );
      });
    });

    describe('When POST /catalog/platforms with title too long', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: 'A'.repeat(101),
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('title');
        expect(res.body.error.errors[0].constraints.isLength).toBe(
          'Platform title must be between 2 and 100 characters',
        );
      });
    });
  });

  describe('Given an invalid URL', () => {
    describe('When POST /catalog/platforms with empty URL', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: '',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('url');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Platform URL cannot be empty',
        );
      });
    });

    describe('When POST /catalog/platforms with non-HTTPS URL', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'http://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('url');
        expect(res.body.error.errors[0].constraints.matches).toBe(
          'Platform URL must start with https://',
        );
      });
    });

    describe('When POST /catalog/platforms with invalid URL format', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'not-a-valid-url',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('url');
        expect(res.body.error.errors[0].constraints.matches).toBe(
          'Platform URL must start with https://',
        );
      });
    });
  });

  describe('Given an invalid country of origin', () => {
    describe('When POST /catalog/platforms with unsupported country', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'InvalidCountry',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('countryOfOrigin');
        expect(res.body.error.errors[0].constraints.isIn).toContain('Country must be one of:');
      });
    });

    describe('When POST /catalog/platforms with empty country when provided', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: '',
          description: 'Streaming platform for movies and series',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('countryOfOrigin');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Country cannot be empty if provided',
        );
      });
    });
  });

  describe('Given an invalid launch date', () => {
    describe('When POST /catalog/platforms with invalid date format', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
          launchDate: 'invalid-date',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('launchDate');
        expect(res.body.error.errors[0].constraints.isDateString).toBe(
          'Launch date must be a valid date in ISO format (YYYY-MM-DD)',
        );
      });
    });

    describe('When POST /catalog/platforms with date too far in future', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const futureDate = new Date();
        futureDate.setFullYear(futureDate.getFullYear() + 2);

        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
          launchDate: futureDate.toISOString().split('T')[0],
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('launchDate');
        expect(res.body.error.errors[0].constraints.isValidDateRange).toBe(
          'Launch date cannot be more than 1 year in the future',
        );
      });
    });

    describe('When POST /catalog/platforms with date before 1990', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Streaming platform for movies and series',
          launchDate: '1989-12-31',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('launchDate');
        expect(res.body.error.errors[0].constraints.isValidDateRange).toBe(
          'Launch date cannot be before 1990',
        );
      });
    });
  });

  describe('Given an invalid description', () => {
    describe('When POST /catalog/platforms with description too short', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'Short',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('description');
        expect(res.body.error.errors[0].constraints.isValidDescription).toBe(
          'Platform description must contain at least 10 meaningful characters',
        );
      });
    });

    describe('When POST /catalog/platforms with description too long', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: 'A'.repeat(501),
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('description');
        expect(res.body.error.errors[0].constraints.isLength).toBe(
          'Platform description must be between 10 and 500 characters',
        );
      });
    });

    describe('When POST /catalog/platforms with empty description when provided', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: '',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('description');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Description cannot be empty if provided',
        );
      });
    });

    describe('When POST /catalog/platforms with description containing only whitespace', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = {
          title: `Netflix-${ts}`,
          url: 'https://assets.netflix.com/icon.png',
          countryOfOrigin: 'United States',
          description: '   ',
        };

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        expect(res.status).toBe(400);
        expect(res.body.error.message).toBe('Validation failed');
        expect(res.body.error.errors).toHaveLength(1);
        expect(res.body.error.errors[0].field).toBe('description');
        expect(res.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Description cannot be empty if provided',
        );
      });
    });
  });
});

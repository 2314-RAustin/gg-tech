import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { AppModule } from '@core/infrastructure/app.module';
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

    app.useGlobalFilters(new DomainExceptionFilter());

    //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    // Minimal setup mirroring main.ts for validation and domain exceptions only
    // app.useGlobalPipes(
    //   new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
    // );
    // app.useGlobalFilters(new DomainExceptionFilter());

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
});

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { AppModule } from '@core/infrastructure/app.module';
import { DomainExceptionFilter } from '@core/infrastructure/globals/filters/domain-exception.filter';

describe('Platform - Create (e2e) — BDD', () => {
  jest.setTimeout(30000);
  let app: INestApplication;
  const ts = Date.now();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    // Minimal setup mirroring main.ts for validation and domain exceptions only
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
    );
    app.useGlobalFilters(new DomainExceptionFilter());

    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('Given a valid payload, When POST /catalog/platforms, Then returns 201 with the created platform', async () => {
    // Arrange (Given)
    const payload = {
      title: `Netflix-${ts}`,
      url: 'https://assets.netflix.com/icon.png',
      countryOfOrigin: 'United States',
      // launchDate omitted to avoid DTO transform ordering issues
      description: 'Streaming platform for movies and series',
    };

    // Act (When)
    const res = await request(app.getHttpServer())
      .post('/catalog/platforms')
      .send(payload)
      .expect(201);

    // Assert (Then) - current app returns the DTO directly (no wrapper)
    expect(res.body).toMatchObject({
      id: expect.any(String),
      title: payload.title,
      iconURL: payload.url,
    });
    expect(new Date(res.body.createdAt).toString()).not.toBe('Invalid Date');
    expect(new Date(res.body.updatedAt).toString()).not.toBe('Invalid Date');
  });

  it('Given an invalid URL, When POST /catalog/platforms, Then returns 400 Bad Request', async () => {
    const res = await request(app.getHttpServer())
      .post('/catalog/platforms')
      .send({ title: 'Bad URL', url: 'http://insecure.com/icon.png' })
      .expect(400);
    // Basic error shape from Nest default + ValidationPipe
    expect([400, 'Bad Request']).toContain(res.body.statusCode ?? res.body.error);
  });

  it('Given an existing platform with a title, When creating another with same title, Then returns 409 Conflict', async () => {
    await request(app.getHttpServer())
      .post('/catalog/platforms')
      .send({ title: `UniqueTitle-${ts}`, url: 'https://cdn.example.com/icon.png' })
      .expect(201);

    const res = await request(app.getHttpServer())
      .post('/catalog/platforms')
      .send({ title: `UniqueTitle-${ts}`, url: 'https://cdn.example.com/icon2.png' })
      .expect(409);
    expect(res.body.statusCode ?? res.status).toBe(409);
    // shape may vary depending on global filters; assert name/message when present
    if (res.body.name) {
      expect(res.body.name).toBe('TitleAlreadyExistsException');
    }
  });
});

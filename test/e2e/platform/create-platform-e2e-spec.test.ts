import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { TestApplicationFactory, PlatformFactory, ResponseHelpers } from '../../support';

describe('Platform - Create (e2e)', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  beforeAll(async () => {
    app = await TestApplicationFactory.createApplication();
  });

  afterAll(async () => {
    await TestApplicationFactory.closeSharedApplication();
  });

  describe('Given a valid payload', () => {
    describe('When POST /catalog/platforms', () => {
      it('Then returns 201 with the created platform', async () => {
        // Given
        const payload = PlatformFactory.createValidPayload();

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const platformResponse = ResponseHelpers.expectSuccessResponse(res, 201);
        expect(platformResponse.body.data).toMatchObject({
          id: expect.any(String) as string,
          title: payload.title,
          iconURL: payload.url,
          createdAt: expect.any(String) as string,
          updatedAt: expect.any(String) as string,
        });

        ResponseHelpers.expectValidISODate(
          (platformResponse.body as { data: { createdAt: string } }).data.createdAt,
        );
        ResponseHelpers.expectValidISODate(
          (platformResponse.body as { data: { updatedAt: string } }).data.updatedAt,
        );
      });
    });
  });

  describe('Given an invalid title', () => {
    describe('When POST /catalog/platforms with empty title', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidTitlePayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'title');
        expect(validationResponse.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Platform title cannot be empty',
        );
      });
    });

    describe('When POST /catalog/platforms with title too short', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidTitlePayload('A');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'title');
        expect(validationResponse.body.error.errors[0].constraints.isLength).toBe(
          'Platform title must be between 2 and 100 characters',
        );
      });
    });

    describe('When POST /catalog/platforms with title too long', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const limits = PlatformFactory.getValidationLimits();
        const longTitle = 'a'.repeat(limits.MAX_TITLE_LENGTH + 1);
        const payload = PlatformFactory.createInvalidTitlePayload(longTitle);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'title');
        expect(validationResponse.body.error.errors[0].constraints.isLength).toBe(
          'Platform title must be between 2 and 100 characters',
        );
      });
    });
  });

  describe('Given an invalid URL', () => {
    describe('When POST /catalog/platforms with empty URL', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidUrlPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'url');
        expect(validationResponse.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Platform URL cannot be empty',
        );
      });
    });

    describe('When POST /catalog/platforms with non-HTTPS URL', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidUrlPayload('http://example.com/icon.png');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'url');
        expect(validationResponse.body.error.errors[0].constraints.matches).toBe(
          'Platform URL must start with https://',
        );
      });
    });

    describe('When POST /catalog/platforms with invalid URL format', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidUrlPayload('invalid-url');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'url');
        expect(validationResponse.body.error.errors[0].constraints.matches).toBe(
          'Platform URL must start with https://',
        );
      });
    });
  });

  describe('Given an invalid country of origin', () => {
    describe('When POST /catalog/platforms with unsupported country', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidCountryPayload('InvalidCountry');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'countryOfOrigin',
        );
        expect(validationResponse.body.error.errors[0].constraints.isIn).toContain(
          'Country must be one of:',
        );
      });
    });

    describe('When POST /catalog/platforms with empty country when provided', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidCountryPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'countryOfOrigin',
        );
        expect(validationResponse.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Country cannot be empty if provided',
        );
      });
    });
  });

  describe('Given an invalid launch date', () => {
    describe('When POST /catalog/platforms with invalid date format', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidDatePayload('invalid-date');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'launchDate');
        expect(validationResponse.body.error.errors[0].constraints.isDateString).toBe(
          'Launch date must be a valid date in ISO format (YYYY-MM-DD)',
        );
      });
    });

    describe('When POST /catalog/platforms with date too far in future', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const futureDate = new Date();
        futureDate.setFullYear(futureDate.getFullYear() + 2);
        const payload = PlatformFactory.createInvalidDatePayload(
          futureDate.toISOString().split('T')[0],
        );

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'launchDate');
        expect(validationResponse.body.error.errors[0].constraints.isValidDateRange).toBe(
          'Launch date cannot be more than 1 year in the future',
        );
      });
    });

    describe('When POST /catalog/platforms with date before 1990', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidDatePayload('1989-12-31');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(res, 'launchDate');
        expect(validationResponse.body.error.errors[0].constraints.isValidDateRange).toBe(
          'Launch date cannot be before 1990',
        );
      });
    });
  });

  describe('Given an invalid description', () => {
    describe('When POST /catalog/platforms with description too short', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidDescriptionPayload('short');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'description',
        );
        expect(validationResponse.body.error.errors[0].constraints.isValidDescription).toBe(
          'Platform description must contain at least 10 meaningful characters',
        );
      });
    });

    describe('When POST /catalog/platforms with description too long', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const limits = PlatformFactory.getValidationLimits();
        const longDescription = 'a'.repeat(limits.MAX_DESCRIPTION_LENGTH + 1);
        const payload = PlatformFactory.createInvalidDescriptionPayload(longDescription);

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'description',
        );
        expect(validationResponse.body.error.errors[0].constraints.isLength).toBe(
          'Platform description must be between 10 and 500 characters',
        );
      });
    });

    describe('When POST /catalog/platforms with empty description when provided', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidDescriptionPayload('');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'description',
        );
        expect(validationResponse.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Description cannot be empty if provided',
        );
      });
    });

    describe('When POST /catalog/platforms with description containing only whitespace', () => {
      it('Then returns 400 with validation error', async () => {
        // Given
        const payload = PlatformFactory.createInvalidDescriptionPayload('   ');

        // When
        const res = await request(app.getHttpServer()).post('/catalog/platforms').send(payload);

        // Then
        const validationResponse = ResponseHelpers.expectValidationErrorResponse(
          res,
          'description',
        );
        expect(validationResponse.body.error.errors[0].constraints.isNotEmpty).toBe(
          'Description cannot be empty if provided',
        );
      });
    });
  });
});

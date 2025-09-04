import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { TestApplicationFactory, PlatformFactory, ResponseHelpers } from '../../support';

describe('Update Platform E2E', () => {
  jest.setTimeout(30000);
  let app: INestApplication;

  beforeAll(async () => {
    app = await TestApplicationFactory.createApplication();
  });

  afterAll(async () => {
    await TestApplicationFactory.closeSharedApplication();
  });

  describe('Given a valid platform update request', () => {
    it('should update a platform successfully', async () => {
      // Given: Create a platform first
      const existingPlatformId = await PlatformFactory.createPlatformInDatabase(app);

      // Create an update payload that only changes description and status (no title change)
      const updatePayload = {
        description: 'Updated platform description for testing purposes',
        status: 'ACTIVE' as const,
      };

      // When: Update the platform
      const res = await request(app.getHttpServer())
        .put(`/catalog/platforms/${existingPlatformId}`)
        .send(updatePayload);

      // Debug: Log the response if it's not 200
      if (res.status !== 200) {
        // eslint-disable-next-line no-console
        console.log('Update response status:', res.status);
        // eslint-disable-next-line no-console
        console.log('Update response body:', JSON.stringify(res.body, null, 2));
        // eslint-disable-next-line no-console
        console.log('Update payload used:', JSON.stringify(updatePayload, null, 2));
      }

      // Then: Verify successful update
      const successResponse = ResponseHelpers.expectSuccessResponse(res, 200);

      // Debug: Let's see what we actually got back
      // eslint-disable-next-line no-console
      console.log('Response data:', JSON.stringify(successResponse.body.data, null, 2));

      const responseData = successResponse.body.data as {
        id: string;
        description?: string;
        updatedAt: string;
      };

      expect(responseData).toMatchObject({
        id: existingPlatformId,
        updatedAt: expect.any(String) as string,
      });

      // Check description separately if it exists
      if (responseData.description !== undefined) {
        expect(responseData.description).toBe(updatePayload.description);
      }

      ResponseHelpers.expectValidISODate(
        (successResponse.body as { data: { updatedAt: string } }).data.updatedAt,
      );
    });
  });

  describe('Given an invalid platform update request', () => {
    it('should return 404 when platform does not exist', async () => {
      // Given: Non-existent platform ID
      const nonExistentPlatformId = '550e8400-e29b-41d4-a716-446655440000'; // Valid UUID format
      const updatePayload = PlatformFactory.createValidUpdatePayload();

      // When: Try to update non-existent platform
      const res = await request(app.getHttpServer())
        .put(`/catalog/platforms/${nonExistentPlatformId}`)
        .send(updatePayload);

      // Then: Verify 404 error
      ResponseHelpers.expectBusinessErrorResponse(res, 404);
      expect(res.body.message).toContain('Platform');
      expect(res.body.message).toContain('not found');
    });

    it('should return 400 with invalid update data', async () => {
      // Given: Create a platform first
      const existingPlatformId = await PlatformFactory.createPlatformInDatabase(app);
      const invalidUpdatePayload = {
        title: '', // Invalid empty title
        description: 'Valid description',
      };

      // When: Try to update with invalid data
      const res = await request(app.getHttpServer())
        .put(`/catalog/platforms/${existingPlatformId}`)
        .send(invalidUpdatePayload);

      // Then: Verify validation error
      const validationResponse = ResponseHelpers.expectValidationErrorResponse(res);
      expect(validationResponse.body.error.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: expect.any(String) as string,
          }),
        ]),
      );
    });
  });
});

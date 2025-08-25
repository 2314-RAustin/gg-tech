import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import * as request from 'supertest';

import { AppModule } from '@core/infrastructure/app.module';

describe('Update Platform E2E', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should update a platform successfully', () => {
    const platformId = 'test-platform-id';
    const updateData = {
      name: 'Updated Platform Name',
      description: 'Updated platform description',
      status: 'ACTIVE',
    };

    return request(app.getHttpServer())
      .put(`/platforms/${platformId}`)
      .send(updateData)
      .expect(200)
      .expect((res) => {
        expect(res.body.success).toBe(true);
        expect(res.body.data.title).toBe(updateData.name);
        expect(res.body.message).toBe('Platform updated successfully');
      });
  });

  it('should return 404 when platform does not exist', () => {
    const platformId = 'non-existent-platform';
    const updateData = {
      name: 'Updated Platform Name',
    };

    return request(app.getHttpServer())
      .put(`/platforms/${platformId}`)
      .send(updateData)
      .expect(404);
  });

  it('should return 400 when trying to deactivate platform with active users', () => {
    const platformId = 'platform-with-users';
    const updateData = {
      status: 'INACTIVE',
    };

    return request(app.getHttpServer())
      .put(`/platforms/${platformId}`)
      .send(updateData)
      .expect(400);
  });
});

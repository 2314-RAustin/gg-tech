import { Platform } from '@catalog/domain/platform/platform.model';
import { IPlatformRepository } from '@catalog/domain/platform/platform.repository';

export class InMemoryPlatformRepository implements IPlatformRepository {
  private readonly platforms: Platform[] = [];

  async create(platform: Platform): Promise<Platform> {
    this.platforms.push(platform);
    return Promise.resolve(platform);
  }
}

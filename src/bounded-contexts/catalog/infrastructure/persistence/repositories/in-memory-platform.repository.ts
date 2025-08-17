import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { Platform } from '@catalog/domain/platform/platform.model';

export class InMemoryPlatformRepository implements IPlatformRepository {
  private readonly platforms: Platform[] = [];

  async create(platform: Platform): Promise<Platform> {
    this.platforms.push(platform);
    return Promise.resolve(platform);
  }

  searchByTitle(title: string): Promise<Platform | null> {
    const platform = this.platforms.find((platform) => platform.title.value === title);
    return Promise.resolve(platform || null);
  }
}

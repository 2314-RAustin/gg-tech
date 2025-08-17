import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { Platform } from '@catalog/domain/platform/platform.model';

export class InMemoryPlatformRepository implements IPlatformRepository {
  private readonly platforms: Platform[] = [];

  public persist(platform: Platform): Promise<void> {
    this.platforms.push(platform);
    return Promise.resolve();
  }

  searchByTitle(title: string): Promise<Platform | null> {
    const platform = this.platforms.find((platform) => platform.title.value === title);
    return Promise.resolve(platform || null);
  }
}

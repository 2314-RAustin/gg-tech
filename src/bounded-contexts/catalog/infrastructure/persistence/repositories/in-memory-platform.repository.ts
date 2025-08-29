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

  findById(id: string): Promise<Platform | null> {
    const platform = this.platforms.find((platform) => platform.id === id);
    return Promise.resolve(platform || null);
  }

  findByIds(ids: string[]): Promise<Platform[]> {
    const platforms = this.platforms.filter((platform) => ids.includes(platform.id));
    return Promise.resolve(platforms);
  }

  findActiveByIds(ids: string[]): Promise<Platform[]> {
    const activePlatforms = this.platforms.filter(
      (platform) => ids.includes(platform.id) && platform.status.isActive(),
    );
    return Promise.resolve(activePlatforms);
  }

  update(platform: Platform): Promise<void> {
    const index = this.platforms.findIndex((p) => p.id === platform.id);
    if (index !== -1) {
      this.platforms[index] = platform;
    }
    return Promise.resolve();
  }
}

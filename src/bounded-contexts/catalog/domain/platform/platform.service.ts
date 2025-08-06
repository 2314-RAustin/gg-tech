import { Platform } from '@catalog/domain/platform/platform.model';
import { IPlatformRepository } from '@catalog/domain/platform/platform.repository';
import { Title } from '@catalog/domain/platform/vos';

export class PlatformService {
  constructor(private readonly repository: IPlatformRepository) {}

  async createPlatform(id: string, title: string, iconURL: string): Promise<Platform> {
    const existingPlatform = await this.repository.findByTitle(new Title(title));
    if (existingPlatform) {
      throw new Error('Platform with this title already exists');
    }

    const platform = Platform.create({ id, title, iconURL });
    await this.repository.save(platform);
    return platform;
  }

  async getPlatformById(id: string): Promise<Platform | null> {
    return this.repository.findById(id);
  }

  async getAllPlatforms(): Promise<Platform[]> {
    return this.repository.findAll();
  }

  async deletePlatform(id: string): Promise<void> {
    const platform = await this.repository.findById(id);
    if (!platform) {
      throw new Error('Platform not found');
    }
    await this.repository.delete(id);
  }
}

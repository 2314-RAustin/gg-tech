import { Platform } from '@catalog/domain/platform/platform.model';
import { Title } from '@catalog/domain/platform/vos';

export interface IPlatformRepository {
  save(platform: Platform): Promise<void>;
  findByTitle(title: Title): Promise<Platform | null>;
  findById(id: string): Promise<Platform | null>;
  findAll(): Promise<Platform[]>;
  delete(id: string): Promise<void>;
}

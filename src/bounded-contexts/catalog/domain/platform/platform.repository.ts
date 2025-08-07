import { Platform } from '@catalog/domain/platform/platform.model';

export interface IPlatformRepository {
  create(platform: Platform): Promise<Platform>;
  // update(id: string, platform: Platform): Promise<Platform>;
  // delete(id: string): Promise<void>;
  // findById(id: string): Promise<Platform | null>;
  // findAll(): Promise<Platform[]>;
}
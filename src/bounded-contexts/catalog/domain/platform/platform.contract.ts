import { Platform } from '@catalog/domain/platform/platform.model';

export interface IPlatformRepository {
  create(platform: Platform): Promise<Platform>;
  // TODO: Refactor search methods with error handling like Optional, Maybe, Either, Result
  searchByTitle(title: string): Promise<Platform | null>;
  // update(id: string, platform: Platform): Promise<Platform>;
  // delete(id: string): Promise<void>;
  // findById(id: string): Promise<Platform | null>;
  // findAll(): Promise<Platform[]>;
}

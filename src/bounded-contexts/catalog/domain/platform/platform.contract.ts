import { Platform } from '@catalog/domain/platform/platform.model';

export interface IPlatformRepository {
  // TODO: Refactor search methods with error handling like Optional, Maybe, Either, Result
  searchByTitle(title: string): Promise<Platform | null>;
  findById(id: string): Promise<Platform | null>;
  findByIds(ids: string[]): Promise<Platform[]>;
  findActiveByIds(ids: string[]): Promise<Platform[]>;
  persist(platform: Platform): Promise<void>;
  update(platform: Platform): Promise<void>;
  // delete(id: string): Promise<void>;
  // findAll(): Promise<Platform[]>;
}

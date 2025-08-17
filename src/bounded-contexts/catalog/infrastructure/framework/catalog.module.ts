import { CreateMovieHandler } from '@catalog/application/use-cases/command/movie/create-movie.use-case';
import { CreatePlatformCommand } from '@catalog/application/use-cases/command/platform/create-platform.command';
import { MOVIE_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { InMemoryMovieRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-platform.repository';
import { MovieController } from '@catalog/infrastructure/presentation/http/controllers/movie-controllers/movie.controller';
import { PlatformController } from '@catalog/infrastructure/presentation/http/controllers/platform/create/create-platform.controller';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { IdsModule } from '@common/infrastructure/ids';

export const CommandHandlers = [CreateMovieHandler, CreatePlatformCommand];
export const QueryHandlers = [];

@Module({
  imports: [CqrsModule, IdsModule],
  controllers: [MovieController, PlatformController],
  providers: [
    {
      provide: MOVIE_REPOSITORY,
      useClass: InMemoryMovieRepository,
    },
    {
      provide: 'PlatformRepository',
      useClass: InMemoryPlatformRepository,
    },
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class CatalogModule {}

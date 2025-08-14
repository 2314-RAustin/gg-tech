import { CreateMovieHandler } from '@catalog/application/use-cases/command/movie/create-movie.use-case';
import { MOVIE_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { MovieController } from '@catalog/infrastructure/http/controllers/movie-controllers/movie.controller';
import { PlatformController } from '@catalog/infrastructure/http/controllers/platform/create/create-platform.controller';
import { InMemoryMovieRepository } from '@catalog/infrastructure/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/repositories/in-memory-platform.repository';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { IdsModule } from '@common/infrastructure/ids';

export const CommandHandlers = [CreateMovieHandler];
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

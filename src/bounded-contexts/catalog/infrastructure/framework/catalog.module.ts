import { CreateMovieHandler } from '@catalog/application/commands/handlers/create-movie.handler';
import { MovieService } from '@catalog/application/movie.service';
import { PlatformService } from '@catalog/application/platform.service';
import { MOVIE_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { MovieController } from '@catalog/infrastructure/http/controllers/movie-controllers/movie.controller';
import { PlatformController } from '@catalog/infrastructure/http/controllers/platform-controllers/platform.controller';
import { InMemoryMovieRepository } from '@catalog/infrastructure/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/repositories/in-memory-platform.repository';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

export const CommandHandlers = [CreateMovieHandler];
export const QueryHandlers = [];

@Module({
  imports: [CqrsModule],
  controllers: [MovieController, PlatformController],
  providers: [
    MovieService,
    PlatformService,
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

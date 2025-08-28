import { CreateMovieHandler } from '@catalog/application/use-cases/command/movie/create-movie.use-case';
import { CreatePlatformUseCase } from '@catalog/application/use-cases/command/platform/create/create-platform.use-case';
import { PaginateMoviesUseCase } from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.use-case';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { PlatformService } from '@catalog/domain/platform/platform.service';
import { InMemoryMovieRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-platform.repository';
import { PaginateMovieController } from '@catalog/infrastructure/presentation/http/controllers/movie/paginate/paginate-movie.controller';
import { PlatformController } from '@catalog/infrastructure/presentation/http/controllers/platform/create/create-platform.controller';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { IdsModule } from '@common/infrastructure/ids';

const CommandUseCases = [CreateMovieHandler, CreatePlatformUseCase];
const QueryUseCases = [PaginateMoviesUseCase];
const DomainService = [PlatformService];

@Module({
  imports: [CqrsModule, IdsModule],
  controllers: [PaginateMovieController, PlatformController],
  providers: [
    {
      provide: MOVIE_REPOSITORY,
      useClass: InMemoryMovieRepository,
    },
    {
      provide: PLATFORM_REPOSITORY,
      useClass: InMemoryPlatformRepository,
    },
    ...CommandUseCases,
    ...QueryUseCases,
    ...DomainService,
  ],
})
export class CatalogModule {}

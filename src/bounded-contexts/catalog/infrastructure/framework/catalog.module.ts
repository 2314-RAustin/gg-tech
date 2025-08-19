import { CreateMovieHandler } from '@catalog/application/use-cases/command/movie/create-movie.use-case';
import { CreatePlatformUseCase } from '@catalog/application/use-cases/command/platform/create-platform.use-case';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { PlatformService } from '@catalog/domain/platform/platform.service';
import { InMemoryMovieRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-platform.repository';
import { MovieController } from '@catalog/infrastructure/presentation/http/controllers/movie-controllers/movie.controller';
import { PlatformController } from '@catalog/infrastructure/presentation/http/controllers/platform/create/create-platform.controller';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { IdsModule } from '@common/infrastructure/ids';

const CommandUseCases = [CreateMovieHandler, CreatePlatformUseCase];
const QueryUseCases = [];
const DomainService = [PlatformService];

@Module({
  imports: [CqrsModule, IdsModule],
  controllers: [MovieController, PlatformController],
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

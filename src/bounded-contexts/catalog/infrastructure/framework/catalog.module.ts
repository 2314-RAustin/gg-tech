import { CreateMovieUseCase } from '@catalog/application/use-cases/command/movie/create/create-movie.use-case';
import { UpdateMovieUseCase } from '@catalog/application/use-cases/command/movie/update/update-movie.use-case';
import { UpdateMoviePlatformsUseCase } from '@catalog/application/use-cases/command/movie/update-platforms/update-movie-platforms.use-case';
import { CreatePlatformUseCase } from '@catalog/application/use-cases/command/platform/create/create-platform.use-case';
import { UpdatePlatformUseCase } from '@catalog/application/use-cases/command/platform/update/update-platform.use-case';
import { GetMovieUseCase } from '@catalog/application/use-cases/queries/movie/get/get-movie.use-case';
import { PaginateMoviesUseCase } from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.use-case';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { MovieService } from '@catalog/domain/movie/movie.service';
import { PlatformService } from '@catalog/domain/platform/platform.service';
import { InMemoryMovieRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/persistence/repositories/in-memory-platform.repository';
import { CreateMovieController } from '@catalog/infrastructure/presentation/http/controllers/movie/create/create-movie.controller';
import { GetMovieController } from '@catalog/infrastructure/presentation/http/controllers/movie/get/get-movie.controller';
import { PaginateMovieController } from '@catalog/infrastructure/presentation/http/controllers/movie/paginate/paginate-movie.controller';
import { UpdateMovieController } from '@catalog/infrastructure/presentation/http/controllers/movie/update/update-movie.controller';
import { CreatePlatformController } from '@catalog/infrastructure/presentation/http/controllers/platform/create/create-platform.controller';
import { UpdatePlatformController } from '@catalog/infrastructure/presentation/http/controllers/platform/update/update-platform.controller';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { IdsModule } from '@common/infrastructure/ids';

const Controllers = [
  CreateMovieController,
  GetMovieController,
  PaginateMovieController,
  UpdateMovieController,
  CreatePlatformController,
  UpdatePlatformController,
];
const CommandUseCases = [
  CreateMovieUseCase,
  UpdateMovieUseCase,
  UpdateMoviePlatformsUseCase,
  CreatePlatformUseCase,
  UpdatePlatformUseCase,
];
const QueryUseCases = [GetMovieUseCase, PaginateMoviesUseCase];
const DomainServices = [PlatformService, MovieService];

@Module({
  imports: [CqrsModule, IdsModule],
  controllers: Controllers,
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
    ...DomainServices,
  ],
})
export class CatalogModule {}

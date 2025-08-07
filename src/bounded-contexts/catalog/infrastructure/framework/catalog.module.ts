import { MovieService } from '@catalog/application/movie.service';
import { PlatformService } from '@catalog/application/platform.service';
import { MovieController } from '@catalog/infrastructure/http/controllers/movie.controller';
import { PlatformController } from '@catalog/infrastructure/http/controllers/platform.controller';
import { InMemoryMovieRepository } from '@catalog/infrastructure/repositories/in-memory-movie.repository';
import { InMemoryPlatformRepository } from '@catalog/infrastructure/repositories/in-memory-platform.repository';
import { Module } from '@nestjs/common';

@Module({
  controllers: [MovieController, PlatformController],
  providers: [
    MovieService,
    PlatformService,
    {
      provide: 'MovieRepository',
      useClass: InMemoryMovieRepository,
    },
    {
      provide: 'PlatformRepository',
      useClass: InMemoryPlatformRepository,
    },
  ],
})
export class CatalogModule {}

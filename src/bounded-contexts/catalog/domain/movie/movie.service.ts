import { Movie } from '@catalog/domain/movie/movie.model';
import { Platform } from '@catalog/domain/platform/platform.model';

import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class MovieService {
  public ensureTitleIsUnique(existingMovie: Movie | null): void {
    if (existingMovie) {
      throw new BusinessConflictDomainException(
        'DUPLICATE_MOVIE_TITLE',
        `A movie with the title "${existingMovie.title.value}" already exists in the catalog`,
      );
    }
  }

  public validatePlatforms(platformIds: string[], activePlatforms: Platform[]): Platform[] {
    if (platformIds.length === 0) {
      throw new BusinessConflictDomainException(
        'NO_PLATFORMS',
        'At least one platform must be provided',
      );
    }

    if (activePlatforms.length !== platformIds.length) {
      const foundIds = activePlatforms.map((platform) => platform.id);
      const missingIds = platformIds.filter((id) => !foundIds.includes(id));

      throw new BusinessConflictDomainException(
        'INVALID_PLATFORMS',
        `The following platform IDs do not exist or are not active: ${missingIds.join(', ')}`,
      );
    }

    return activePlatforms;
  }
}

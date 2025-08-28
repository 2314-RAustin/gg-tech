import { ListMovie } from '@catalog/domain/movie/list-movie.model';
import { IPlatformPrimitivesSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

import { PaginationOutputDto } from '@common/infrastructure/dtos/pagination-options/output-pagination.dto';

interface IListMoviePaginationOutDto {
  id: string;
  title: string;
  slug: string;
  imageURL: string;
  directorName: string;
  score: number;
  createdAt: Date;
  updatedAt: Date;
  platforms: IPlatformPrimitivesSchema[];
}

export class PaginateMovieOutDto extends PaginationOutputDto<IListMoviePaginationOutDto> {
  constructor(list: ListMovie, page: number, limit: number) {
    const { items, total } = list.toPrimitives();

    super(items, page, limit, total);
  }
}

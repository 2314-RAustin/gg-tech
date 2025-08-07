import { MovieService } from '@catalog/application/movie.service';
import { CreateMovieDto } from '@catalog/infrastructure/http/dtos/create-movie.dto';
import { Controller, Post, Body } from '@nestjs/common';

@Controller('movies')
export class MovieController {
  constructor(private readonly movieService: MovieService) {}

  @Post()
  create(@Body() createMovieDto: CreateMovieDto) {
    return this.movieService.create(createMovieDto);
  }
}

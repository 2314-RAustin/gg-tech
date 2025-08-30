import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';

export class InvalidMovieSchemaException extends InvalidOperationDomainException {
  private static readonly ERROR_NAME = 'INVALID_MOVIE_SCHEMA';

  constructor(message: string) {
    super(InvalidMovieSchemaException.ERROR_NAME, message);
  }
}

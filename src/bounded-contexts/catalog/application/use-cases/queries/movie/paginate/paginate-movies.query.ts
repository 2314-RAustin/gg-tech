import { OrderTypeEnum } from '@common/domain/order-type-enum';

export const MOVIE_ORDER_BY_VALUES = [
  'id',
  'title',
  'slug',
  'directorName',
  'score',
  'createdAt',
  'updatedAt',
] as const;

export type MovieOrderByType = (typeof MOVIE_ORDER_BY_VALUES)[number];

export enum OrderType {
  ASC = 'ASC',
  DESC = 'DESC',
  NONE = 'NONE',
}

export interface IMovieFilters {
  id?: string;
  title?: string;
  slug?: string;
  directorName?: string;
  score?: number;
  createdAtFrom?: Date;
  createdAtTo?: Date;
}

export interface IPaginateMoviesParams {
  page?: number;
  limit?: number;
  orderBy?: MovieOrderByType;
  orderType?: OrderTypeEnum;
  id?: string;
  title?: string;
  slug?: string;
  directorName?: string;
  score?: number;
  createdAtFrom?: string;
  createdAtTo?: string;
}

export class PaginateMoviesQuery {
  public readonly page: number;
  public readonly limit: number;
  public readonly orderBy?: MovieOrderByType;
  public readonly orderType?: 'ASC' | 'DESC';
  public readonly filters: IMovieFilters;

  constructor(params: IPaginateMoviesParams) {
    this.page = params.page || 1;
    this.limit = params.limit || 10;
    this.orderBy = params.orderBy;

    this.orderType = this.mapOrderType(params.orderType);
    this.filters = this.mapFilters(params);
  }

  private mapOrderType(orderType?: OrderTypeEnum): 'ASC' | 'DESC' | undefined {
    if (!orderType || orderType === OrderTypeEnum.NONE) {
      return undefined;
    }

    return orderType as 'ASC' | 'DESC';
  }

  private mapFilters(params: IPaginateMoviesParams): IMovieFilters {
    const filters: IMovieFilters = {};

    if (params.id) filters.id = params.id;
    if (params.title) filters.title = params.title;
    if (params.slug) filters.slug = params.slug;
    if (params.directorName) filters.directorName = params.directorName;
    if (params.score !== undefined) filters.score = params.score;
    if (params.createdAtFrom) filters.createdAtFrom = new Date(params.createdAtFrom);
    if (params.createdAtTo) filters.createdAtTo = new Date(params.createdAtTo);

    return filters;
  }
}

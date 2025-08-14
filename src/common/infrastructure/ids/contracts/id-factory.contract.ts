export type IdKindType =
  | 'uuid-v4'
  | 'uuid-v5'
  | 'hashid'
  | 'snowflake'
  | 'base58'
  | 'base62'
  | 'nanoid';

export interface IIdGenerator<TOptions = void> {
  generate(options?: TOptions): string;
}

export interface IIdFactory {
  get<TOptions = void>(kind: IdKindType): IIdGenerator<TOptions>;
}

export const ID_FACTORY = Symbol('ID_FACTORY');

export interface IIdGenerator<TOptions = void> {
  generate(options?: TOptions): string;
}

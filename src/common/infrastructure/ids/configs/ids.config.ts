import { Version1Options } from 'uuid';

export interface IUuidFourOptions {
  options?: {
    random?: Uint8Array;
    rng?: () => Uint8Array;
  };
  buf: undefined;
  offset?: number;
}

export interface IUuidFiveOptions {
  namespace?: string;
  name?: string;
}

export interface IUuidSixOptions {
  options?: Version1Options;
  buf?: undefined;
  offset?: number;
}

export interface IHashIdConfig {
  salt?: string;
  minLength?: number;
}

export interface IHashIdOptions {
  numbers?: number | number[];
}

export interface ISnowflakeConfig {
  epoch?: number; // custom epoch
  workerId?: number; // 0-31
  processId?: number; // 0-31
}

export interface ISnowflakeOptions {
  as?: 'string' | 'number' | 'bigint';
}

export interface IBaseXOptions {
  size?: number; // how many random bytes to generate before encoding
}

export interface INanoIdOptions {
  size?: number; // default 21
  alphabet?: string; // if provided, use custom alphabet
}

export interface IIdsConfig {
  hashid?: IHashIdConfig;
  snowflake?: ISnowflakeConfig;
}

export const DEFAULT_IDS_CONFIG: IIdsConfig = {
  hashid: { minLength: 8 },
  snowflake: {},
};

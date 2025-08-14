import { Inject, Injectable } from '@nestjs/common';

import type {
  IBaseXOptions,
  IHashIdOptions,
  INanoIdOptions,
  ISnowflakeOptions,
  IUuidFiveOptions,
} from '@common/infrastructure/ids/configs/ids.config';
import {
  ID_FACTORY,
  type IIdFactory,
} from '@common/infrastructure/ids/contracts/id-factory.contract';

@Injectable()
export class IdsService {
  constructor(@Inject(ID_FACTORY) private readonly factory: IIdFactory) {}

  uuidV4(): string {
    return this.factory.get('uuid-v4').generate();
  }

  uuidV5(options?: IUuidFiveOptions): string {
    return this.factory.get<IUuidFiveOptions>('uuid-v5').generate(options);
  }

  nanoId(options?: INanoIdOptions): string {
    return this.factory.get<INanoIdOptions>('nanoid').generate(options);
  }

  base58(options?: IBaseXOptions): string {
    return this.factory.get<IBaseXOptions>('base58').generate(options);
  }

  base62(options?: IBaseXOptions): string {
    return this.factory.get<IBaseXOptions>('base62').generate(options);
  }

  hashId(options?: IHashIdOptions): string {
    return this.factory.get<IHashIdOptions>('hashid').generate(options);
  }

  snowflake(options?: ISnowflakeOptions): string {
    return this.factory.get<ISnowflakeOptions>('snowflake').generate(options);
  }
}

import type { IIdsConfig } from '@common/infrastructure/ids/configs/ids.config';
import type {
  IIdFactory,
  IIdGenerator,
  IdKindType,
} from '@common/infrastructure/ids/contracts/id-factory.contract';
import {
  Base58IdGenerator,
  Base62IdGenerator,
} from '@common/infrastructure/ids/generators/basex.generator';
import { HashIdGenerator } from '@common/infrastructure/ids/generators/hashid.generator';
import { NanoIdGenerator } from '@common/infrastructure/ids/generators/nanoid.generator';
import { SnowflakeGenerator } from '@common/infrastructure/ids/generators/snowflake.generator';
import {
  UuidV4Generator,
  UuidV5Generator,
} from '@common/infrastructure/ids/generators/uuid.generator';

type GeneratorUnionType =
  | UuidV4Generator
  | UuidV5Generator
  | NanoIdGenerator
  | Base58IdGenerator
  | Base62IdGenerator
  | HashIdGenerator
  | SnowflakeGenerator;

export class IdFactory implements IIdFactory {
  private readonly registry = new Map<IdKindType, GeneratorUnionType>();

  constructor(private readonly config: IIdsConfig = {}) {
    // Pre-register simple generators that don't need config
    this.registry.set('uuid-v4', new UuidV4Generator());
    this.registry.set('uuid-v5', new UuidV5Generator());
    this.registry.set('nanoid', new NanoIdGenerator());
    this.registry.set('base58', new Base58IdGenerator());
    this.registry.set('base62', new Base62IdGenerator());

    // Config-based generators
    this.registry.set('hashid', new HashIdGenerator(this.config.hashid));
    this.registry.set('snowflake', new SnowflakeGenerator(this.config.snowflake));
  }

  get<TOptions = void>(kind: IdKindType): IIdGenerator<TOptions> {
    const gen = this.registry.get(kind);
    if (!gen) throw new Error(`Id generator for kind '${kind}' is not registered`);
    return gen as unknown as IIdGenerator<TOptions>;
  }
}

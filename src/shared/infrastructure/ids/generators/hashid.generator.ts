import Hashids from 'hashids';

import type { IHashIdConfig, IHashIdOptions } from '@shared/infrastructure/ids/configs/ids.config';
import type { IIdGenerator } from '@shared/infrastructure/ids/interfaces/id-generator.interface';

export class HashIdGenerator implements IIdGenerator<IHashIdOptions> {
  private readonly hasher: Hashids;

  constructor(config?: IHashIdConfig) {
    this.hasher = new Hashids(config?.salt, config?.minLength);
  }

  generate(options?: IHashIdOptions): string {
    if (!options?.numbers && options?.numbers !== 0) {
      // If no numbers provided, just randomize 2 parts to diversify.
      const a = Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);
      const b = Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);
      return this.hasher.encode(a, b);
    }

    return Array.isArray(options.numbers)
      ? this.hasher.encode(...options.numbers)
      : this.hasher.encode(options.numbers);
  }
}

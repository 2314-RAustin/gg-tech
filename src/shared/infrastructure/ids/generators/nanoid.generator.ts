import { customAlphabet, nanoid } from 'nanoid';

import type { INanoIdOptions } from '@shared/infrastructure/ids/configs/ids.config';
import type { IIdGenerator } from '@shared/infrastructure/ids/interfaces/id-generator.interface';

export class NanoIdGenerator implements IIdGenerator<INanoIdOptions> {
  generate(options?: INanoIdOptions): string {
    if (options?.alphabet) {
      const size = options.size ?? 21;
      return customAlphabet(options.alphabet, size)();
    }
    return nanoid(options?.size ?? 21);
  }
}

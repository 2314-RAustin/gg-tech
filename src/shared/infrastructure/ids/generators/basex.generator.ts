import crypto from 'node:crypto';

import baseX from 'base-x';

import type { IBaseXOptions } from '@shared/infrastructure/ids/configs/ids.config';
import type { IIdGenerator } from '@shared/infrastructure/ids/interfaces/id-generator.interface';

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE62_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

abstract class BaseXGeneratorBase implements IIdGenerator<IBaseXOptions> {
  protected abstract readonly alphabet: string;

  generate(options?: IBaseXOptions): string {
    const encoder = baseX(this.alphabet);
    const size = Math.max(8, Math.min(options?.size ?? 16, 64));
    const bytes = crypto.randomBytes(size);
    return encoder.encode(bytes);
  }
}

export class Base58IdGenerator extends BaseXGeneratorBase {
  protected readonly alphabet = BASE58_ALPHABET;
}

export class Base62IdGenerator extends BaseXGeneratorBase {
  protected readonly alphabet = BASE62_ALPHABET;
}

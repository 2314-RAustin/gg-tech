import { v4 as uuidV4, v5 as uuidV5, v6 as uuidV6 } from 'uuid';

import type {
  IUuidFiveOptions,
  IUuidSixOptions,
} from '@common/infrastructure/ids/configs/ids.config';
import type { IIdGenerator } from '@common/infrastructure/ids/interfaces/id-generator.interface';

export class UuidV4Generator implements IIdGenerator<void> {
  generate(): string {
    return uuidV4();
  }
}

export class UuidV5Generator implements IIdGenerator<IUuidFiveOptions> {
  generate(options?: IUuidFiveOptions): string {
    const namespace = options?.namespace ?? uuidV5.URL;
    const name = options?.name ?? 'default';
    return uuidV5(name, namespace);
  }
}

export class UuidV6Generator implements IIdGenerator<IUuidSixOptions> {
  generate(options?: IUuidSixOptions): string {
    const { options: uuidOptions, buf, offset } = options ?? {};
    return uuidV6(uuidOptions, buf, offset);
  }
}

import { v4 as uuidv4, v5 as uuidv5, v6 as uuidV6 } from 'uuid';

import type { IUuidFiveOptions } from '@shared/infrastructure/ids/configs/ids.config';
import type { IIdGenerator } from '@shared/infrastructure/ids/interfaces/id-generator.interface';

export class UuidV4Generator implements IIdGenerator<void> {
  generate(): string {
    return uuidv4();
  }
}

export class UuidV5Generator implements IIdGenerator<IUuidFiveOptions> {
  generate(options?: IUuidFiveOptions): string {
    const namespace = options?.namespace ?? uuidv5.URL;
    const name = options?.name ?? 'default';
    return uuidv5(name, namespace);
  }
}

export class UuidV6Generator implements IIdGenerator<void> {
  generate(): string {
    return uuidV6();
  }
}

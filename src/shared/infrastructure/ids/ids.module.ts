import { Module, Provider } from '@nestjs/common';

import { DEFAULT_IDS_CONFIG, IIdsConfig } from '@shared/infrastructure/ids/configs/ids.config';
import { ID_FACTORY } from '@shared/infrastructure/ids/contracts/id-factory.contract';
import { IdFactory } from '@shared/infrastructure/ids/factory/id.factory';
import { IdsService } from '@shared/infrastructure/ids/ids.service';

export const IDS_CONFIG = Symbol('IDS_CONFIG');

const providers: Provider[] = [
  {
    provide: IDS_CONFIG,
    useValue: DEFAULT_IDS_CONFIG satisfies IIdsConfig,
  },
  {
    provide: ID_FACTORY,
    useFactory: (config: IIdsConfig) => new IdFactory(config),
    inject: [IDS_CONFIG],
  },
  IdsService,
];

@Module({
  providers,
  exports: providers,
})
export class IdsModule {}

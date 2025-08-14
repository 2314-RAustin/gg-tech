import { Module, Provider } from '@nestjs/common';

import { DEFAULT_IDS_CONFIG, IIdsConfig } from '@common/infrastructure/ids/configs/ids.config';
import {
  ID_FACTORY,
  ID_GENERATOR_SERVICE,
} from '@common/infrastructure/ids/contracts/id-factory.contract';
import { IdFactory } from '@common/infrastructure/ids/factory/id.factory';
import { IdGeneratorService } from '@common/infrastructure/ids/id-generator.service';

export const IDS_CONFIG = Symbol('IDS_CONFIG');

const providers: Provider[] = [
  {
    provide: IDS_CONFIG,
    useValue: DEFAULT_IDS_CONFIG,
  },
  {
    provide: ID_FACTORY,
    useFactory: (config: IIdsConfig) => new IdFactory(config),
    inject: [IDS_CONFIG],
  },
  {
    provide: ID_GENERATOR_SERVICE,
    useClass: IdGeneratorService,
  },
];

@Module({
  providers,
  exports: providers,
})
export class IdsModule {}

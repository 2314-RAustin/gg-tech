import { CatalogModule } from '@catalog/infrastructure/framework/catalog.module';
import { Module } from '@nestjs/common';

import { IdsModule } from '@common/infrastructure/ids';

@Module({
  imports: [CatalogModule, IdsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}

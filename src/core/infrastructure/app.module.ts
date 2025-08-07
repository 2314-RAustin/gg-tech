import { CatalogModule } from '@catalog/infrastructure/framework/catalog.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [CatalogModule],
  controllers: [],
  providers: [],
})
export class AppModule {}

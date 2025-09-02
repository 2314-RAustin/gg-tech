import { ValidationPipe, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '@core/infrastructure/app.module';
import { DomainExceptionFilter } from '@core/infrastructure/globals/filters/domain-exception.filter';
import { HttpGlobalFilter } from '@core/infrastructure/globals/filters/http-global.filter';
import {
  TimeoutGlobalInterceptor,
  TransformGlobalInterceptor,
} from '@core/infrastructure/globals/interceptors';
import { ValidationGlobalPipe } from '@core/infrastructure/globals/pipes/validation-global.pipe';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.useGlobalInterceptors(new TimeoutGlobalInterceptor(), new TransformGlobalInterceptor());

  app.useGlobalPipes(
    new ValidationGlobalPipe(),
    new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
  );

  app.useGlobalFilters(new HttpGlobalFilter(), new DomainExceptionFilter());

  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap().catch((error) => {
  Logger.error('Error starting application:', error);
  process.exit(1);
});

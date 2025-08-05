import { NestFactory } from '@nestjs/core';
import { AppModule } from '@core/infrastructure/app.module';
import {
  TimeoutGlobalInterceptor,
  TransformGlobalInterceptor,
} from '@core/infrastructure/globals/interceptors';
import { ValidationGlobalPipe } from './globals/pipes';
import { ValidationPipe } from '@nestjs/common';
import { HttpGlobalFilter } from './globals/filters';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalInterceptors(
    new TimeoutGlobalInterceptor(),
    new TransformGlobalInterceptor(),
  );

  app.useGlobalPipes(
    new ValidationGlobalPipe(),
    new ValidationPipe({ forbidUnknownValues: true, whitelist: true }),
  );

  app.useGlobalFilters(new HttpGlobalFilter());

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();

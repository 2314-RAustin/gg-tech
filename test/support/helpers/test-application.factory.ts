import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { AppModule } from '@core/infrastructure/app.module';
import { HttpGlobalFilter } from '@core/infrastructure/globals/filters';
import { DomainExceptionFilter } from '@core/infrastructure/globals/filters/domain-exception.filter';
import {
  TimeoutGlobalInterceptor,
  TransformGlobalInterceptor,
} from '@core/infrastructure/globals/interceptors';
import { ValidationGlobalPipe } from '@core/infrastructure/globals/pipes';

/**
 * Configuración centralizada para crear aplicaciones NestJS en tests E2E
 */
export class TestApplicationFactory {
  private static app: INestApplication | null = null;

  /**
   * Crea y configura una nueva aplicación NestJS para tests
   */
  static async createApplication(): Promise<INestApplication> {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const app = moduleRef.createNestApplication();

    // Configurar interceptors globales
    app.useGlobalInterceptors(new TimeoutGlobalInterceptor(), new TransformGlobalInterceptor());

    // Configurar pipes globales
    app.useGlobalPipes(
      new ValidationGlobalPipe(),
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    // Configurar filtros globales
    app.useGlobalFilters(new HttpGlobalFilter(), new DomainExceptionFilter());

    await app.init();
    return app;
  }

  /**
   * Obtiene una aplicación singleton para reutilizar en múltiples tests
   * Útil para tests que no requieren aislamiento completo
   */
  static async getSharedApplication(): Promise<INestApplication> {
    this.app ??= await this.createApplication();
    return this.app;
  }

  /**
   * Cierra la aplicación compartida
   */
  static async closeSharedApplication(): Promise<void> {
    if (this.app) {
      await this.app.close();
      this.app = null;
    }
  }

  /**
   * Reinicia la aplicación compartida
   */
  static async restartSharedApplication(): Promise<INestApplication> {
    await this.closeSharedApplication();
    return this.getSharedApplication();
  }
}

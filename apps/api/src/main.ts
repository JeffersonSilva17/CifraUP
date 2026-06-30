import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { config as loadEnv } from 'dotenv';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';

function loadApiEnv(): void {
  const candidates = [
    resolve(process.cwd(), 'apps/api/.env'),
    resolve(process.cwd(), '.env'),
  ];

  for (const candidate of candidates) {
    if (!existsSync(candidate)) {
      continue;
    }

    loadEnv({
      path: candidate,
      override: false,
    });

    return;
  }
}

function resolvePort(): number {
  const raw = process.env.PORT ?? '3000';
  const port = Number(raw);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: "${raw}"`);
  }

  return port;
}

async function bootstrap() {
  loadApiEnv();

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  );
  const port = resolvePort();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('CifraUP API')
    .setDescription(
      'Contratos iniciais do fluxo principal: envio de URL, consulta de status do job e resultado inicial.'
    )
    .setVersion('1.0')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  await SwaggerModule.setup('docs', app, swaggerDocument);

  await app.listen(port, '0.0.0.0');
  Logger.log(`Application is running on: http://localhost:${port}`);
  Logger.log(`OpenAPI docs available at: http://localhost:${port}/docs`);
}

bootstrap().catch((error: unknown) => {
  Logger.error('Failed to start application', error);
  process.exit(1);
});

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as express from 'express';
import { AppModule } from './app.module';

try {
  (process as any).loadEnvFile?.();
} catch {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));
  app.setGlobalPrefix('api');
  app.enableCors({ origin: '*' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: false, transform: true }));
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`BuildTrack Pakistan NestJS API listening on http://localhost:${port}/api`);
}
bootstrap();

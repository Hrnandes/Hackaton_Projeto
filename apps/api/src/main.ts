import 'reflect-metadata';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.use(helmet());
  app.enableCors({
    origin: process.env.APP_URL?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
  });
  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3333);
}

bootstrap();

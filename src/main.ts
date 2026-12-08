import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const allowedOrigins = process.env.CORS_ORIGIN
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const app = await NestFactory.create(AppModule, {
    cors: allowedOrigins?.length
      ? { origin: allowedOrigins, credentials: true }
      : true,
  });
  await app.listen(Number(process.env.PORT || 5000));
}
bootstrap();

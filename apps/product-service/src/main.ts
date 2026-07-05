import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { PRODUCT_TCP_HOST, PRODUCT_TCP_PORT } from '@assignment/shared';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  );

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: PRODUCT_TCP_HOST,
      port: PRODUCT_TCP_PORT
    }
  });

  await app.startAllMicroservices();
  await app.listen(Number(process.env.PRODUCT_HTTP_PORT ?? 3001));
}

bootstrap();

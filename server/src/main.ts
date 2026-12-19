import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import {
  parseCorsOrigins,
  parseTrustProxy,
} from './common/config/http-config.util.js';


async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  const configService = app.get(ConfigService);

  // Behind a reverse proxy (for example Render) every request arrives from the
  // proxy's IP. Trusting its forwarded header lets rate limiting see the real
  // visitor. Set TRUST_PROXY=1 in production; leave it unset locally.
  const trustProxy = parseTrustProxy(configService.get<string>('TRUST_PROXY'));
  if (trustProxy > 0) {
    app.set('trust proxy', trustProxy);
  }

  // Allowed browser origins, comma-separated in CORS_ORIGINS.
  app.enableCors({
    origin: parseCorsOrigins(configService.get<string>('CORS_ORIGINS')),
  });

  // Configure the basic information about the CarPool API.
  const config = new DocumentBuilder()
    .setTitle('CarPool API')
    .setDescription('API documentation for the CarPool ride-sharing platform')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  // Generate the OpenAPI document from our NestJS application.
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  // Register ValidationPipe globally so every incoming request is
  // validated against its DTO using class-validator decorators
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();



// import { NestFactory } from '@nestjs/core';
// import { AppModule, ObserveInstrument } from './app.module.js';
// import { ValidationPipe } from '@nestjs/common';
// import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';


// async function bootstrap() {
//   const app = await NestFactory.create(AppModule, {
//     instrument: ObserveInstrument,
//   });

//   app.enableCors({
//     origin: 'http://localhost:5173',
//   });

//   // Configure the basic information about the CarPool API.
//   const config = new DocumentBuilder()
//     .setTitle('CarPool API')
//     .setDescription('API documentation for the CarPool ride-sharing platform')
//     .setVersion('1.0')
//     .addBearerAuth(
//       {
//         type: 'http',
//         scheme: 'bearer',
//         bearerFormat: 'JWT',
//         in: 'header',
//       },
//       'JWT-auth',
//     )
//     .build();

//   // Generate the OpenAPI document from our NestJS application.
//   const documentFactory = () => SwaggerModule.createDocument(app, config);
//   SwaggerModule.setup('api', app, documentFactory);

//   // Register ValidationPipe globally so every incoming request is
//   // validated against its DTO using class-validator decorators
//   app.useGlobalPipes(
//     new ValidationPipe({
//       whitelist: true,
//       forbidNonWhitelisted: true,
//       transform: true,
//     }),
//   );

//   await app.listen(process.env.PORT ?? 3000);
// }
// await bootstrap();

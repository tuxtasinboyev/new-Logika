import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import session from 'express-session';
import passport from 'passport';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors()
  // Swagger config
  const config = new DocumentBuilder()
    .setTitle('Groups API')
    .setDescription('Group va Lessonlar uchun API')
    .setVersion('1.0')
    .build();

  app.use(session({
    secret: 'some_secret', // maxfiy kalit
    resave: false,
    saveUninitialized: false,
  }));
  app.use(passport.initialize());
  app.use(passport.session());
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // localhost:3000/api

  await app.listen(3000);
}
bootstrap();

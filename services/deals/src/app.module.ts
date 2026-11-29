import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import Joi from 'joi';
import { fileURLToPath } from 'node:url';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: fileURLToPath(new URL('../.env', import.meta.url)),
      validationSchema: Joi.object({
        PORT: Joi.number().integer().min(1).max(65535).required(),
        DATABASE_URL: Joi.string().required(),
        OIDC_ISSUER: Joi.string().uri({ scheme: ['http', 'https'] }).required(),
        OIDC_AUDIENCE: Joi.string().required(),
        ACCESS_API_URL: Joi.string().uri({ scheme: ['http', 'https'] }).required(),
      }),
    }),
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
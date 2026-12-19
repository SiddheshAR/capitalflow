import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { DbService } from './db.service.js';
import Joi from 'joi';
import { fileURLToPath } from 'node:url';
import { AccessController } from './access.controller.js';
import { AccessPolicyService } from './access-policy.service.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { PrismaService } from './prisma.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: fileURLToPath(new URL('../../../.env', import.meta.url)),
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
        DATABASE_URL: Joi.string().required(),
        OIDC_ISSUER: Joi.string().uri({ scheme: ['http', 'https'] }).required(),
        OIDC_AUDIENCE: Joi.string().required(),
      }),
    }),
  ],
  controllers: [AppController, AccessController],
  providers: [DbService
    ,  PrismaService,
  AccessTokenGuard,
  AccessPolicyService,
  ],
})
export class AppModule {}

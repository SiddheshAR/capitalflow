import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';

export type AuthRequest = Request & {
    accessToken: string;
  identity: {
    issuer: string;
    subject: string;
  };
};

@Injectable()
export class AccessTokenGuard implements CanActivate {
  private readonly issuer: string;
  private readonly audience: string;
  private readonly jwks: ReturnType<typeof createRemoteJWKSet>;

  constructor(config: ConfigService) {
    this.issuer = config.getOrThrow<string>('OIDC_ISSUER');
    this.audience = config.getOrThrow<string>('OIDC_AUDIENCE');

    this.jwks = createRemoteJWKSet(
      new URL(
        `${this.issuer.replace(/\/$/, '')}/protocol/openid-connect/certs`,
      ),
      {
        timeoutDuration: 3000,
        cacheMaxAge: 5 * 60 * 1000,
        cooldownDuration: 30_000,
      },
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const header = request.headers.authorization;
    const match = header?.match(/^Bearer ([^\s]+)$/i);

    if (!match) {
      throw new UnauthorizedException('A Bearer access token is required');
    }

    try {
      const { payload } = await jwtVerify(match[1], this.jwks, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
      });

      if (typeof payload.sub !== 'string' || !payload.sub.trim()) {
        throw new Error('Missing subject');
      }

      request.identity = {
        issuer: this.issuer,
        subject: payload.sub,
      };
      request.accessToken = match[1];
      return true;
    } catch {
      throw new UnauthorizedException('Access token could not be verified');
    }
  }
}
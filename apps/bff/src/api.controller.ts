import {
  BadGatewayException,
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Req,
  ServiceUnavailableException,
  UnauthorizedException,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { decodeJwt } from 'jose';

type SignedInSession = Request['session'] & {
  user?: {
    subject: string;
    email?: string;
    displayName?: string;
  };
  accessToken?: string;
};

@Controller('api')
export class ApiController {
  constructor(private readonly config: ConfigService) {}

  @Get('me')
  getMe(@Req() request: Request) {
    const user = (request.session as SignedInSession).user;
    if (!user) {
      throw new UnauthorizedException('PLease sign in');
    }
    return user;
  }

  @Get('access/me')
  accessMe(@Req() request: Request) {
    return this.accessGet(request, '/v1/me');
  }

  @Get('projects/:projectId/capabilities')
  capabilities(
    @Req() request: Request,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ) {
    return this.accessGet(request, `v1/projects/${projectId}/capabilities`);
  }

  @Get('organizations/:orgId/me/project-ids')
  projectIds(
    @Req() request: Request,
    @Param('orgId', new ParseUUIDPipe()) organizationId: string,
  ) {
    return this.accessGet(
      request,
      `/v1/organizations/${organizationId}/me/project-ids`,
    );
  }

  private sessionToken(request: Request): string {
    const session = request.session as SignedInSession;
    if (!session.user || !session.accessToken) {
      throw new UnauthorizedException('Please log in');
    }
    try {
      const { exp } = decodeJwt(session.accessToken);
      if (
        typeof exp !== 'number' ||
        !Number.isFinite(exp) ||
        exp * 1000 <= Date.now()
      ) {
        throw new Error('Token expired');
      }
    } catch {
      throw new UnauthorizedException('Please log in again');
    }
    return session.accessToken;
  }

  private async accessGet(
    request: Request,
    path: string,
    target: 'ACCESS_API_URL' | 'DEALS_API_URL' = 'ACCESS_API_URL',
  ): Promise<unknown> {
    const token = this.sessionToken(request);
    const baseUrl = this.config.getOrThrow<string>(target);
    const response = await fetch(new URL(path, baseUrl), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(target === 'DEALS_API_URL' ? 8000 : 3000),
      redirect: 'error',
      cache: 'no-store',
    }).catch(() => {
      throw new ServiceUnavailableException('Access is unavailable');
    });

    switch (response.status) {
      case 400:
        throw new BadRequestException('Access rejected the request');
      case 401:
        throw new UnauthorizedException('Please log in again');
      case 403:
        throw new ForbiddenException('Access denied');
      case 404:
        throw new NotFoundException('Resource not found');
      case 503:
        throw new ServiceUnavailableException('Access is unavailable');
    }

    if (!response.ok) {
      throw new BadGatewayException('Access request failed');
    }
    return response.json().catch(() => {
      throw new BadGatewayException('Invalid API response');
    });
  }

  @Get('organizations/:orgId/projects')
  projectList(
    @Req() request: Request,
    @Param('orgId', new ParseUUIDPipe()) organizationId: string,
    @Query('limit') limit?: string,
  ) {
    const query = new URLSearchParams();

    if (limit !== undefined) {
      query.set('limit', limit);
    }

    return this.accessGet(
      request,
      `/v1/organizations/${organizationId}/projects?${query.toString()}`,
      'DEALS_API_URL',
    );
  }

  @Get('organizations/:orgId/projects/:id')
  projectDetail(
    @Req() request: Request,
    @Param('orgId', new ParseUUIDPipe()) organizationId: string,
    @Param('id', new ParseUUIDPipe()) projectId: string,
    @Query('limit') limit?: string,
  ) {
    return this.accessGet(
      request,
      `/v1/organizations/${organizationId}/projects/${projectId}`,
      'DEALS_API_URL',
    );
  }
}

import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AccessTokenGuard } from './access-token.guard.js';
import type { AuthRequest } from './access-token.guard.js';
import { AccessPolicyService } from './access-policy.service.js';

@Controller('v1')
@UseGuards(AccessTokenGuard)
export class AccessController {
  constructor(private readonly policy: AccessPolicyService) {}

  @Get('me')
  me(@Req() request: AuthRequest) {
    return this.policy.employee(request.identity);
  }

  @Get('projects/:id/capabilities')
  capabilities(
    @Req() request: AuthRequest,
    @Param('id', new ParseUUIDPipe()) projectId: string,
  ) {
    return this.policy.capabilities(request.identity, projectId);
  }

  @Get('organizations/:orgId/me/project-ids')
  projectIds(
    @Req() request: AuthRequest,
    @Param('orgId', new ParseUUIDPipe()) organizationId: string,
  ) {
    return this.policy.readableProjects(request.identity, organizationId);
  }
}
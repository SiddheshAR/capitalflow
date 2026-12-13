import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AccessTokenGuard } from './access-token.guard.js';
import type { AuthRequest } from './access-token.guard.js';
import { AccessClient } from './access-client.service.js';
import { PrismaService } from './prisma.service.js';

@Controller('v1/organizations/:orgId/projects')

@UseGuards(AccessTokenGuard)
export class ProjectsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessClient,
  ) {}

  @Get(':id')
  async detail(
    @Req() request: AuthRequest,
    @Param('orgId', new ParseUUIDPipe()) organizationId: string,
    @Param('id', new ParseUUIDPipe()) projectId: string,
  ) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
        status: 'ACTIVE',
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    await this.access.requireProjectRead(
      request.accessToken,
      project.organizationId,
      project.id,
    );

    return project;
  }
}


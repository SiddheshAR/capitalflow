import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
  DefaultValuePipe,
  ParseIntPipe,
  Query,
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

  @Get()
  async list(
    @Req() request: AuthRequest,
    @Param('orgId', new ParseUUIDPipe()) organizationId: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe)
    limit: number,
  ) {
    const projectIds = await this.access.readableProjectIds(
      request.accessToken,
      organizationId,
    );

    const items = await this.prisma.project.findMany({
      where: {
        organizationId,
        id: { in: projectIds },
        status: 'ACTIVE',
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: Math.max(1, Math.min(50, limit)),
    });

    return { items };
  }
}

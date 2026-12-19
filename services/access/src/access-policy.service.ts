import {
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { AuthRequest } from './access-token.guard.js';
import { PrismaService } from './prisma.service.js';

@Injectable()
export class AccessPolicyService {
  constructor(private readonly prisma: PrismaService) {}

  async employee(identity: AuthRequest['identity']) {
    const principal = await this.prisma.principal.findFirst({
      where: {
        idpIssuer: identity.issuer,
        idpSubject: identity.subject,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        displayName: true,
        organizationMemberships: {
          where: {
            status: 'ACTIVE',
            organization: { status: 'ACTIVE' },
          },
          select: { organizationId: true },
        },
      },
    });

    if (!principal || !principal.organizationMemberships.length) {
      throw new ForbiddenException('Active Access enrollment is required');
    }

    return {
      principalId: principal.id,
      displayName: principal.displayName,
      organizationIds: principal.organizationMemberships.map(
        (membership) => membership.organizationId,
      ),
    };
  }

  async capabilities(identity: AuthRequest['identity'], projectId: string) {
    const employee = await this.employee(identity);

    const membership = await this.prisma.projectMembership.findFirst({
      where: {
        principalId: employee.principalId,
        projectId,
        status: 'ACTIVE',
        project: {
          status: 'ACTIVE',
          organizationId: { in: employee.organizationIds },
          organization: { status: 'ACTIVE' },
        },
      },
      select: {
        project: {
          select: { projectId: true, organizationId: true },
        },
        roleAssignments: {
          select: {
            role: {
              select: {
                key: true,
                permissions: { select: { actionKey: true } },
              },
            },
          },
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('Project access denied');
    }

    const roles = membership.roleAssignments.map(
      (assignment) => assignment.role.key,
    );

    const actions = membership.roleAssignments.flatMap(
      (assignment) =>
        assignment.role.permissions.map((permission) => permission.actionKey),
    );

    return {
      projectId: membership.project.projectId,
      organizationId: membership.project.organizationId,
      roles: [...new Set(roles)].sort(),
      actions: [...new Set(actions)].sort(),
    };
  }

  async readableProjects(
    identity: AuthRequest['identity'],
    organizationId: string,
  ) {
    const employee = await this.employee(identity);

    if (!employee.organizationIds.includes(organizationId)) {
      throw new ForbiddenException('Organization access denied');
    }

    const memberships = await this.prisma.projectMembership.findMany({
      where: {
        principalId: employee.principalId,
        status: 'ACTIVE',
        project: {
          organizationId,
          status: 'ACTIVE',
          organization: { status: 'ACTIVE' },
        },
        roleAssignments: {
          some: {
            role: {
              permissions: {
                some: { actionKey: 'project.read' },
              },
            },
          },
        },
      },
      select: { projectId: true },
      orderBy: { projectId: 'asc' },
      take: 201,
    });

    if (memberships.length > 200) {
      throw new ServiceUnavailableException(
        'Project listing requires a paginated contract',
      );
    }

    return {
      organizationId,
      projectIds: memberships.map((membership) => membership.projectId),
    };
  }
}
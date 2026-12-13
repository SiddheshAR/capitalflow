import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Joi from 'joi';

const capabilitiesSchema = Joi.object({
  projectId: Joi.string().guid().required(),
  organizationId: Joi.string().guid().required(),
  actions: Joi.array().items(Joi.string().required()).required(),
}).unknown(true);

@Injectable()
export class AccessClient {
  constructor(private readonly config: ConfigService) {}
  async requireProjectRead(
    token: string,
    organizationId: string,
    projectId: string,
  ): Promise<void> {
    const baseUrl = this.config.getOrThrow<string>('ACCESS_API_URL');
    const url = new URL(`/v1/projects/${projectId}/capabilities`, baseUrl);

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(3000),
      redirect: 'error',
      cache: 'no-store',
    }).catch(() => {
      throw new ServiceUnavailableException('Access is unavailable');
    });
    if (response.status == 401) {
      throw new UnauthorizedException('Please log in again');
    }
    if (response.status === 403 || response.status === 404) {
      throw new NotFoundException('Project not found');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException('Access request failed');
    }

    const body: unknown = await response.json().catch(() => {
      throw new ServiceUnavailableException('Invalid Access response');
    });
    const {error,value} =capabilitiesSchema.validate(body);

    if (error) {
      throw new ServiceUnavailableException('Invalid Access response');
    }
    const capabilities = value as {
      projectId: string;
      organizationId: string;
      actions: string[];
    };

    if (
      capabilities.projectId !== projectId ||
      capabilities.organizationId !== organizationId ||
      !capabilities.actions.includes('project.read')
    ) {
      throw new NotFoundException('Project not found');
    }
  }
}

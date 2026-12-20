import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';

@Injectable()
export class DocumentStorageService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(DocumentStorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(config: ConfigService) {
    this.bucket = config.getOrThrow<string>('S3_BUCKET');

    this.client = new S3Client({
      endpoint: config.getOrThrow<string>('S3_ENDPOINT'),
      region: config.getOrThrow<string>('S3_REGION'),
      credentials: {
        accessKeyId: config.getOrThrow<string>('S3_ACCESS_KEY_ID'),
        secretAccessKey: config.getOrThrow<string>(
          'S3_SECRET_ACCESS_KEY',
        ),
      },
      forcePathStyle: true,
      maxAttempts: 2,
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.client.send(
        new HeadBucketCommand({
          Bucket: this.bucket,
        }),
        {
          abortSignal: AbortSignal.timeout(5000),
        },
      );

      this.logger.log('Document storage connection verified');
    } catch {
      throw new Error(
        'Document storage check failed. Check SeaweedFS, the bucket, and S3 credentials.',
      );
    }
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }
}

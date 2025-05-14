import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaServiceMock extends PrismaClient {
  constructor() {
    super({
      datasources: {
        db: {
          url: 'mock-database-url',
        },
      },
    });
  }

  async onModuleInit() {
    // No-op for mock
  }

  async enableShutdownHooks(app: any) {
    // No-op for mock
  }
}

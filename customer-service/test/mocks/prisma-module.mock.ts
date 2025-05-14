import { Module } from '@nestjs/common';
import { PrismaServiceMock } from './prisma-service.mock';

@Module({
  providers: [PrismaServiceMock],
  exports: [PrismaServiceMock],
})
export class PrismaModuleMock {
  static forRoot(datasources?: { db: { url: string } }) {
    return {
      module: PrismaModuleMock,
      providers: [
        {
          provide: 'DATABASE_URL',
          useValue: datasources?.db.url || 'mock-database-url',
        },
        PrismaServiceMock,
      ],
      exports: [PrismaServiceMock],
    };
  }
}

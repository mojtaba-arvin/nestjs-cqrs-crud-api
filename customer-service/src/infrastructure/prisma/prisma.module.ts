import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {
  static forRoot(datasources?: { db: { url: string } }) {
    return {
      module: PrismaModule,
      providers: [
        {
          provide: 'DATABASE_URL',
          useValue: datasources?.db.url || process.env.DATABASE_URL,
        },
        PrismaService,
      ],
      exports: [PrismaService],
    };
  }
}

import { Test } from '@nestjs/testing';
import { PrismaService } from './prisma.service';
import { execSync } from 'child_process';
import { join } from 'path';

describe('Prisma Migrations', () => {
  let prisma: PrismaService;

  beforeAll(async () => {
    if (!process.env.TEST_MIGRATIONS_DONE) {
      const prismaSchemaPath = join(__dirname, '../../../prisma/schema.prisma');

      const migrateInitCommand = `DATABASE_URL=$TEST_DATABASE_URL pnpm prisma migrate dev --name init --schema=${prismaSchemaPath}`;
      execSync(migrateInitCommand, { stdio: 'inherit' });

      const migrateDeployCommand = `DATABASE_URL=$TEST_DATABASE_URL pnpm prisma migrate deploy --schema=${prismaSchemaPath}`;
      execSync(migrateDeployCommand, { stdio: 'inherit' });

      process.env.MIGRATIONS_DONE = 'true';
    }

    const module = await Test.createTestingModule({
      providers: [
        PrismaService,
        {
          provide: 'DATABASE_URL',
          useValue: process.env.TEST_DATABASE_URL,
        },
      ],
    }).compile();

    prisma = module.get<PrismaService>(PrismaService);
    await prisma.$connect();
    await prisma.$executeRaw`CREATE SCHEMA IF NOT EXISTS test`;
    await prisma.$executeRaw`SET search_path TO test`;
  }, 30000);

  afterAll(async () => {
    await prisma.$executeRaw`DROP SCHEMA IF EXISTS test CASCADE`;
    await prisma.$disconnect();
  });

  it('should have Customer table with required fields', async () => {
    const tables = await prisma.$queryRaw<Array<{ table_name: string }>>`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'test'
  `;
    console.log('Existing tables:', tables);
    expect(tables.some((t) => t.table_name === 'customers')).toBeTruthy();

    const customerColumns = await prisma.$queryRaw<
      Array<{ column_name: string }>
    >`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'customers' 
      AND table_schema = 'test'
    `;

    const requiredColumns = [
      'id',
      'firstName',
      'lastName',
      'dateOfBirth',
      'email',
      'phone',
      'bankAccount',
    ];
    const columnNames = customerColumns.map((col: any) => col.column_name);
    expect(columnNames).toEqual(expect.arrayContaining(requiredColumns));
  });

  it('should have Event table with versioning', async () => {
    const customerColumns = await prisma.$queryRaw<
      Array<{ column_name: string }>
    >`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'events'
      AND table_schema = 'test'
    `;

    const requiredColumns = [
      'id',
      'type',
      'payload',
      'version',
      'customerId',
      'timestamp',
    ];
    const columnNames = customerColumns.map((col: any) => col.column_name);
    expect(columnNames).toEqual(expect.arrayContaining(requiredColumns));
  });
});

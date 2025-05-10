import { Test } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('Prisma Migrations', () => {
  let prisma: PrismaService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    prisma = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should have Customer table with required fields', async () => {
    const customerColumns = await prisma.$queryRaw<
      Array<{ column_name: string }>
    >`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'customers'
    `;

    const requiredColumns = [
      'id',
      'firstName',
      'lastName',
      'dateOfBirth',
      'email',
      'PhoneNumber',
      'bankAccount',
    ];
    const columnNames = customerColumns.map((col: any) => col.column_name);
    requiredColumns.forEach((column) => {
      expect(columnNames).toContain(column);
    });
  });

  it('should have Event table with versioning', async () => {
    const customerColumns = await prisma.$queryRaw<
      Array<{ column_name: string }>
    >`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'events'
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
    requiredColumns.forEach((column) => {
      expect(columnNames).toContain(column);
    });
  });
});

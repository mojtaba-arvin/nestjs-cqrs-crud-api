import { Test } from '@nestjs/testing';
import { CustomerPrismaRepository } from './customer.repository';
import { PrismaService } from '../prisma/prisma.service';
import { Customer } from '../../domain/customer/customer.entity';
import { validate as isUUID } from 'uuid';

describe('CustomerPrismaRepository', () => {
  let repository: CustomerPrismaRepository;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CustomerPrismaRepository,
        {
          provide: PrismaService,
          useValue: {
            customer: {
              findUnique: jest.fn(),
              findFirst: jest.fn(),
              findMany: jest.fn(),
              upsert: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    repository = module.get<CustomerPrismaRepository>(CustomerPrismaRepository);
    prisma = module.get<PrismaService>(
      PrismaService,
    ) as jest.Mocked<PrismaService>;
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      (prisma.customer.findUnique as jest.Mock).mockResolvedValue({
        id: '123e4567-e89b-12d3-a456-426614174000',
        firstName: 'Moj',
        lastName: 'Niv',
        dateOfBirth: new Date('1990-01-01'),
        email: 'moj.niv@example.com',
        phone: '+14155552671',
        bankAccount: 'GB82WEST12345698765432',
      });

      const customer = await repository.findById(
        '123e4567-e89b-12d3-a456-426614174000',
      );
      expect(customer).toBeInstanceOf(Customer);
    });
  });

  describe('nextId', () => {
    it('should generate a valid UUID', async () => {
      const id = await repository.nextId();
      expect(isUUID(id)).toBe(true);
    });
  });
});

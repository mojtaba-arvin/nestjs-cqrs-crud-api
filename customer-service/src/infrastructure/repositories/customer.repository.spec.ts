import { Test } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CustomerPrismaRepository } from './customer.repository';
import { PrismaService } from '../prisma/prisma.service';
import { Customer } from '../../domain/customer/customer.entity';
import { validate as isUUID } from 'uuid';

describe('CustomerPrismaRepository', () => {
  let repository: CustomerPrismaRepository;
  let prisma: jest.Mocked<PrismaService>;

  const customeProps = {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'john@example.com',
    phone: '+14155552671',
    bankAccount: 'GB82WEST12345698765432',
  };
  const mockCustomer = Customer.create(
    '123e4567-e89b-12d3-a456-426614174000',
    customeProps,
  );

  beforeEach(async () => {
    const prismaMock = {
      customer: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
      },
    };

    (prismaMock.customer.findUnique as jest.Mock).mockClear();
    (prismaMock.customer.findUnique as jest.Mock)
      .mockResolvedValueOnce(mockCustomer)
      .mockResolvedValueOnce(null);

    const module = await Test.createTestingModule({
      providers: [
        CustomerPrismaRepository,
        {
          provide: PrismaService,
          useValue: prismaMock,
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
      (prisma.customer.findUnique as jest.Mock).mockResolvedValue(mockCustomer);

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

  describe('save operations', () => {
    it('should throw conflict on duplicate email', async () => {
      (prisma.customer.upsert as jest.Mock).mockRejectedValue({
        code: 'P2002',
      });
      const customer = Customer.create('123e4567-e89b-12d3-a456-426614174000', {
        ...customeProps,
      });
      await expect(repository.save(customer)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should update existing customer', async () => {
      (prisma.customer.upsert as jest.Mock).mockImplementation(async (args) => {
        return args.update ? { ...mockCustomer, ...args.update } : mockCustomer;
      });

      const customer = Customer.create('123e4567-e89b-12d3-a456-426614174000', {
        ...customeProps,
      });
      await repository.save(customer);
      expect(prisma.customer.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: '123e4567-e89b-12d3-a456-426614174000' },
          update: expect.anything(),
        }),
      );
    });
  });

  describe('delete operations', () => {
    it('should soft delete customer', async () => {
      (prisma.customer.update as jest.Mock).mockResolvedValue({
        ...mockCustomer,
        isDeleted: true,
      });
      await repository.delete('123e4567-e89b-12d3-a456-426614174000');
      expect(prisma.customer.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: '123e4567-e89b-12d3-a456-426614174000' },
          data: { isDeleted: true },
        }),
      );
    });
  });
});

import { Test } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { CustomerPrismaRepository } from './customer.repository';
import { PrismaService } from '../prisma/prisma.service';
import { Customer } from '../../domain/customer/customer.entity';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { validate as isUUID } from 'uuid';
import { AppLogger } from '../../common/logger/logger.service';
import { mockLogger } from '../../../test/mocks/logger.mock';

describe('CustomerPrismaRepository', () => {
  let repository: CustomerPrismaRepository;
  let prisma: jest.Mocked<PrismaService>;
  let logger: jest.Mocked<AppLogger>;

  const customeProps = {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'john@example.com',
    phone: '+14155552671',
    bankAccount: 'GB82WEST12345698765432',
  };
  const mockCustomer = new Customer(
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
        {
          provide: AppLogger,
          useValue: mockLogger,
        },
      ],
    }).compile();

    repository = module.get<CustomerPrismaRepository>(CustomerPrismaRepository);
    prisma = module.get<PrismaService>(
      PrismaService,
    ) as jest.Mocked<PrismaService>;
    logger = module.get<AppLogger>(AppLogger) as jest.Mocked<AppLogger>;
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      (prisma.customer.findUnique as jest.Mock).mockResolvedValue(mockCustomer);

      const customerAggregate = await repository.findById(
        '123e4567-e89b-12d3-a456-426614174000',
      );
      expect(customerAggregate).toBeInstanceOf(CustomerAggregate);
      expect(logger.setContext).toHaveBeenCalledWith(
        'CustomerPrismaRepository',
      );
      expect(logger.debug).toHaveBeenCalledWith(
        expect.stringContaining('Looking up customer by ID'),
      );
    });
  });

  describe('nextId', () => {
    it('should generate a valid UUID', async () => {
      const id = await repository.nextId();
      expect(isUUID(id)).toBe(true);
      expect(logger.debug).toHaveBeenCalledWith(
        expect.stringContaining('Generated new customer ID'),
      );
    });
  });

  describe('save operations', () => {
    it('should throw conflict on duplicate email', async () => {
      (prisma.customer.upsert as jest.Mock).mockRejectedValue({
        code: 'P2002',
      });
      const customer = new Customer('123e4567-e89b-12d3-a456-426614174000', {
        ...customeProps,
      });

      await expect(
        repository.save(CustomerAggregate.fromCustomer(customer)),
      ).rejects.toThrow(ConflictException);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining('Conflict saving customer'),
      );
    });

    it('should update existing customer', async () => {
      (prisma.customer.upsert as jest.Mock).mockImplementation(async (args) => {
        return args.update ? { ...mockCustomer, ...args.update } : mockCustomer;
      });

      const customer = new Customer('123e4567-e89b-12d3-a456-426614174000', {
        ...customeProps,
      });
      await repository.save(CustomerAggregate.fromCustomer(customer));
      expect(prisma.customer.upsert).toHaveBeenCalled();
      expect(logger.log).toHaveBeenCalledWith(
        expect.stringContaining('Customer with ID'),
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
      expect(prisma.customer.update).toHaveBeenCalled();
      expect(logger.log).toHaveBeenCalledWith(
        expect.stringContaining('Customer with ID'),
      );
    });
  });
});

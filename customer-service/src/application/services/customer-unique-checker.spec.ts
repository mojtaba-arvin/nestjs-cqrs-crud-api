import { Test } from '@nestjs/testing';
import { CustomerUniqueChecker } from './customer-unique-checker';
import type { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity'; // Import the Customer type

describe('CustomerUniqueChecker', () => {
  let checker: CustomerUniqueChecker;
  let mockRepository: jest.Mocked<CustomerRepository>;

  beforeEach(async () => {
    // Mock the CustomerRepository
    mockRepository = {
      findAll: jest.fn(),
    } as unknown as jest.Mocked<CustomerRepository>;

    const module = await Test.createTestingModule({
      providers: [
        CustomerUniqueChecker,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: mockRepository,
        },
      ],
    }).compile();

    checker = module.get<CustomerUniqueChecker>(CustomerUniqueChecker);
  });

  it('should return true if customer is unique', async () => {
    // Mock data: No existing customer matches the input
    mockRepository.findAll.mockResolvedValue([
      Customer.create('1', {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: new Date('1990-01-01'),
        email: 'john.doe@example.com',
        phone: '+14155552671',
        bankAccount: 'DE44500105175407324931',
      }),
    ]);
    const input = {
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: new Date('1995-05-05'),
    };

    const result = await checker.isUnique(input);
    expect(result).toBe(true);
  });

  it('should return false if customer is a duplicate', async () => {
    // Mock data: No existing customer matches the input
    mockRepository.findAll.mockResolvedValue([
      Customer.create('some-id', {
        firstName: 'jane',
        lastName: 'smith',
        dateOfBirth: new Date('1995-05-05'),
        email: 'jd@example.com',
        phone: '+14155552671',
        bankAccount: 'DE44500105175407324931',
      }),
    ]);

    const input = {
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: new Date('1995-05-05'),
    };

    const result = await checker.isUnique(input);
    expect(result).toBe(false);
  });
});

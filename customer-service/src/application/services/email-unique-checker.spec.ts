import { Test } from '@nestjs/testing';
import { EmailUniqueChecker } from './email-unique-checker';
import type { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';

describe('EmailUniqueChecker', () => {
  let checker: EmailUniqueChecker;
  let mockRepository: jest.Mocked<CustomerRepository>;

  beforeEach(async () => {
    mockRepository = {
      findByEmail: jest.fn(),
    } as unknown as jest.Mocked<CustomerRepository>;

    const module = await Test.createTestingModule({
      providers: [
        EmailUniqueChecker,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: mockRepository,
        },
      ],
    }).compile();

    checker = module.get<EmailUniqueChecker>(EmailUniqueChecker);
  });

  it('should return true if email is unique (not found)', async () => {
    mockRepository.findByEmail.mockResolvedValue(null);

    const result = await checker.isUnique('unique@example.com');
    expect(result).toBe(true);
    expect(mockRepository.findByEmail).toHaveBeenCalledWith(
      'unique@example.com',
    );
  });

  it('should return false if email is already in use', async () => {
    const mockCustomer = Customer.create('id-1', {
      firstName: 'Alice',
      lastName: 'Smith',
      dateOfBirth: new Date('1992-01-01'),
      email: 'existing@example.com',
      phone: '+14155552671',
      bankAccount: 'DE44500105175407324931',
    });

    mockRepository.findByEmail.mockResolvedValue(mockCustomer);

    const result = await checker.isUnique('existing@example.com');
    expect(result).toBe(false);
    expect(mockRepository.findByEmail).toHaveBeenCalledWith(
      'existing@example.com',
    );
  });
});

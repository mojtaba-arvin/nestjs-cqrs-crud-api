import { Test } from '@nestjs/testing';
import { faker } from '@faker-js/faker';
import { EmailUniqueChecker } from './email-unique-checker';
import type { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { CUSTOMER_INTERFACE } from '../../../test/mocks/customer.mock';
import { createMockCustomerRepository } from '../../../test/factories/customer-repository.factory';

describe('EmailUniqueChecker', () => {
  let checker: EmailUniqueChecker;
  let mockRepository: jest.Mocked<CustomerRepository>;
  let customerAggregate: CustomerAggregate;

  beforeEach(async () => {
    customerAggregate = CustomerAggregate.fromCustomer(CUSTOMER_INTERFACE);
    mockRepository = createMockCustomerRepository();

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
    const uniqueEmail = faker.internet.email();

    const result = await checker.isUnique(uniqueEmail);
    expect(result).toBe(true);
    expect(mockRepository.findByEmail).toHaveBeenCalledWith(uniqueEmail);
  });

  it('should return false if email is already in use', async () => {
    mockRepository.findByEmail.mockResolvedValue(customerAggregate);

    const result = await checker.isUnique(CUSTOMER_INTERFACE.email);
    expect(result).toBe(false);
    expect(mockRepository.findByEmail).toHaveBeenCalledWith(
      CUSTOMER_INTERFACE.email,
    );
  });
});

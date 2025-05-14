import { Test } from '@nestjs/testing';
import { faker } from '@faker-js/faker';
import { CustomerUniqueChecker } from './customer-unique-checker';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { CUSTOMER_INTERFACE } from '@test/mocks/customer.mock';
import { CustomerRepositoryMock } from '@test/mocks/customer-repository.mock';
import { mockLogger } from '@test/mocks/logger.mock';

describe('CustomerUniqueChecker', () => {
  let checker: CustomerUniqueChecker;
  let mockRepository: CustomerRepositoryMock;
  const customerData = CUSTOMER_INTERFACE;
  let customerAggregate: CustomerAggregate;

  beforeEach(async () => {
    customerAggregate = CustomerAggregate.fromCustomer(customerData);
    mockRepository = new CustomerRepositoryMock();

    await mockRepository.save(customerAggregate);

    const module = await Test.createTestingModule({
      providers: [
        CustomerUniqueChecker,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: mockRepository,
        },
        {
          provide: 'ILogger',
          useValue: mockLogger,
        },
      ],
    }).compile();

    checker = module.get<CustomerUniqueChecker>(CustomerUniqueChecker);
  });

  it('should return true if customer is unique', async () => {
    const input = {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      dateOfBirth: faker.date.birthdate(),
    };

    const result = await checker.isUnique(input);
    expect(result).toBe(true);
  });

  it('should return false if customer is a duplicate', async () => {
    const input = {
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      dateOfBirth: customerData.dateOfBirth,
    };

    const result = await checker.isUnique(input);
    expect(result).toBe(false);
  });
});

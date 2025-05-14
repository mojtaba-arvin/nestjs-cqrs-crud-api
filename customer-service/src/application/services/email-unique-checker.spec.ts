import { Test } from '@nestjs/testing';
import { faker } from '@faker-js/faker';
import { EmailUniqueChecker } from './email-unique-checker';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { CUSTOMER_INTERFACE } from '@test/mocks/customer.mock';
import { CustomerRepositoryMock } from '@test/mocks/customer-repository.mock';

describe('EmailUniqueChecker', () => {
  let checker: EmailUniqueChecker;
  let mockRepository: CustomerRepositoryMock;
  let customerAggregate: CustomerAggregate;

  beforeEach(async () => {
    customerAggregate = CustomerAggregate.fromCustomer(CUSTOMER_INTERFACE);
    mockRepository = new CustomerRepositoryMock();

    await mockRepository.save(customerAggregate);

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
    const uniqueEmail = faker.internet.email();
    const result = await checker.isUnique(uniqueEmail);
    expect(result).toBe(true);
  });

  it('should return false if email is already in use', async () => {
    const result = await checker.isUnique(CUSTOMER_INTERFACE.email);
    expect(result).toBe(false);
  });
});

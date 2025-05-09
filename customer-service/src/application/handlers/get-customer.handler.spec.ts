import { Test, TestingModule } from '@nestjs/testing';
import { GetCustomerHandler } from './get-customer.handler';
import { GetCustomerQuery } from '../queries/get-customer.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';

describe('GetCustomerHandler', () => {
  let handler: GetCustomerHandler;
  let repository: jest.Mocked<CustomerRepository>;

  const customerId = '123e4567-e89b-12d3-a456-426614174000';
  const mockCustomer = Customer.create(customerId, {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'john@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetCustomerHandler,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    handler = module.get<GetCustomerHandler>(GetCustomerHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
  });

  it('should return customer entity when found', async () => {
    repository.findById.mockResolvedValue(mockCustomer);
    const query = new GetCustomerQuery(customerId);

    const result = await handler.execute(query);

    expect(repository.findById).toHaveBeenCalledWith(customerId);
    expect(result).toBeInstanceOf(Customer);
    expect(result?.id).toBe(customerId);
  });
});

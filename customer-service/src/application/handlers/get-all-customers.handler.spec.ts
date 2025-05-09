import { Test, TestingModule } from '@nestjs/testing';
import { GetAllCustomersHandler } from './get-all-customers.handler';
import { GetAllCustomersQuery } from '../queries/get-all-customers.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';

describe('GetAllCustomersHandler', () => {
  let handler: GetAllCustomersHandler;
  let repository: jest.Mocked<CustomerRepository>;

  const mockCustomers = [
    Customer.create('id1', {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: new Date('1990-01-01'),
      email: 'john@example.com',
      phone: '+14155552671',
      bankAccount: 'DE44500105175407324931',
    }),
    Customer.create('id2', {
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: new Date('1985-05-15'),
      email: 'jane@example.com',
      phone: '+14155552222',
      bankAccount: 'DE44500105175407324931',
    }),
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetAllCustomersHandler,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    handler = module.get<GetAllCustomersHandler>(GetAllCustomersHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
  });

  it('should return all customers', async () => {
    repository.findAll.mockResolvedValue(mockCustomers);
    const query = new GetAllCustomersQuery();

    const result = await handler.execute(query);

    expect(repository.findAll).toHaveBeenCalled();
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('id1');
    expect(result[1].id).toBe('id2');
  });

  it('should return empty array when no customers exist', async () => {
    repository.findAll.mockResolvedValue([]);
    const query = new GetAllCustomersQuery();

    const result = await handler.execute(query);

    expect(result).toEqual([]);
  });
});

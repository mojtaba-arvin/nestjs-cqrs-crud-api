import { Test, TestingModule } from '@nestjs/testing';
import { DeleteCustomerHandler } from './delete-customer.handler';
import { DeleteCustomerCommand } from '../command/delete-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { EventPublisher } from '@nestjs/cqrs';
import { Customer } from '../../domain/customer/customer.entity';

describe('DeleteCustomerHandler', () => {
  let handler: DeleteCustomerHandler;
  let repository: jest.Mocked<CustomerRepository>;
  let publisher: jest.Mocked<EventPublisher>;

  const customerId = '123e4567-e89b-12d3-a456-426614174000';
  const existingCustomer = Customer.create(customerId, {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'john@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  });

  beforeEach(async () => {
    const mockDeletedCustomer = {
      ...existingCustomer,
      delete: jest.fn(),
      getUncommittedEvents: jest
        .fn()
        .mockReturnValue([{ type: 'CustomerDeletedEvent' }]),
      commit: jest.fn(),
    } as unknown as Customer;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteCustomerHandler,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: {
            findById: jest.fn().mockResolvedValue(existingCustomer),
            saveEvents: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: EventPublisher,
          useValue: {
            mergeObjectContext: jest.fn().mockReturnValue(mockDeletedCustomer),
          },
        },
      ],
    }).compile();

    handler = module.get<DeleteCustomerHandler>(DeleteCustomerHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
    publisher = module.get(EventPublisher);
  });

  it('should delete customer successfully', async () => {
    const command = new DeleteCustomerCommand(customerId);

    await handler.execute(command);

    expect(repository.findById).toHaveBeenCalledWith(customerId);
    expect(publisher.mergeObjectContext).toHaveBeenCalled();

    const customerAggregate =
      publisher.mergeObjectContext.mock.results[0].value;
    expect(customerAggregate.commit).toHaveBeenCalled();

    expect(repository.saveEvents).toHaveBeenCalledWith(customerId, [
      { type: 'CustomerDeletedEvent' },
    ]);
  });

  it('should propagate repository errors', async () => {
    repository.saveEvents.mockRejectedValue(new Error('Database error'));
    const command = new DeleteCustomerCommand(customerId);

    await expect(handler.execute(command)).rejects.toThrow('Database error');
  });
});

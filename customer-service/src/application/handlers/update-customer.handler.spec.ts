import { EventPublisher } from '@nestjs/cqrs';
import { Test, TestingModule } from '@nestjs/testing';
import { UpdateCustomerHandler } from './update-customer.handler';
import { UpdateCustomerCommand } from '../command/update-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { BusinessRuleValidationException } from '../../common/exceptions/business-rule-validation.exception';

describe('UpdateCustomerHandler', () => {
  let handler: UpdateCustomerHandler;
  let repository: jest.Mocked<CustomerRepository>;
  let publisher: jest.Mocked<EventPublisher>;
  let emailUniqueChecker: jest.Mocked<EmailUniqueChecker>;

  const customerId = '123e4567-e89b-12d3-a456-426614174000';
  const existingCustomer = Customer.create(customerId, {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'old@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  });

  beforeEach(async () => {
    const mockUpdatedCustomer = {
      ...existingCustomer,
      firstName: 'Updated',
      email: 'new@example.com',
      getUncommittedEvents: jest
        .fn()
        .mockReturnValue([{ type: 'CustomerUpdatedEvent' }]),
      commit: jest.fn(),
    } as unknown as Customer;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateCustomerHandler,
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
            mergeObjectContext: jest.fn().mockReturnValue(mockUpdatedCustomer),
          },
        },
        {
          provide: EmailUniqueChecker,
          useValue: {
            isUnique: jest.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compile();

    handler = module.get<UpdateCustomerHandler>(UpdateCustomerHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
    publisher = module.get(EventPublisher);
    emailUniqueChecker = module.get(EmailUniqueChecker);
  });

  it('should update customer successfully', async () => {
    const command = new UpdateCustomerCommand(customerId, {
      firstName: 'Updated',
      email: 'new@example.com',
    });

    const mockUpdatedCustomer = {
      ...existingCustomer,
      firstName: 'Updated',
      email: 'new@example.com',
      getUncommittedEvents: jest
        .fn()
        .mockReturnValue([{ type: 'CustomerUpdatedEvent' }]),
      commit: jest.fn(),
    } as unknown as Customer;

    publisher.mergeObjectContext.mockReturnValue(mockUpdatedCustomer);

    const result = await handler.execute(command);

    expect(repository.findById).toHaveBeenCalledWith(customerId);
    expect(emailUniqueChecker.isUnique).toHaveBeenCalledWith('new@example.com');
    expect(publisher.mergeObjectContext).toHaveBeenCalled();
    expect(mockUpdatedCustomer.commit).toHaveBeenCalled();
    expect(repository.saveEvents).toHaveBeenCalledWith(customerId, [
      { type: 'CustomerUpdatedEvent' },
    ]);
    expect(result).toEqual(mockUpdatedCustomer);
  });

  it('should throw when email is not unique', async () => {
    emailUniqueChecker.isUnique.mockResolvedValue(false);
    const command = new UpdateCustomerCommand(customerId, {
      email: 'duplicate@example.com',
    });

    await expect(handler.execute(command)).rejects.toThrow(
      BusinessRuleValidationException,
    );
    await expect(handler.execute(command)).rejects.toThrow(
      'Email already in use',
    );
  });

  it('should not check email uniqueness when email not changed', async () => {
    const command = new UpdateCustomerCommand(customerId, {
      firstName: 'Updated',
      email: 'old@example.com', // Same as existing
    });

    await handler.execute(command);
    expect(emailUniqueChecker.isUnique).not.toHaveBeenCalled();
  });
});

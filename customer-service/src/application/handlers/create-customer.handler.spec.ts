import { Test, TestingModule } from '@nestjs/testing';
import { EventPublisher } from '@nestjs/cqrs';
import { BusinessRuleValidationException } from '../../common/exceptions/business-rule-validation.exception';
import { CreateCustomerHandler } from './create-customer.handler';
import { CreateCustomerCommand } from '../command/create-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerUniqueChecker } from '../services/customer-unique-checker';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { Customer } from '../../domain/customer/customer.entity';

describe('CreateCustomerHandler', () => {
  let handler: CreateCustomerHandler;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let customerUniqueChecker: jest.Mocked<CustomerUniqueChecker>;
  let emailUniqueChecker: jest.Mocked<EmailUniqueChecker>;
  let eventPublisher: jest.Mocked<EventPublisher>;

  const validCommand = new CreateCustomerCommand(
    'John',
    'Doe',
    new Date('1990-01-01'),
    'john@example.com',
    '+14155552671',
    'DE44500105175407324931',
  );

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateCustomerHandler,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: {
            nextId: jest.fn().mockResolvedValue('generated-uuid-123'),
            saveEvents: jest.fn().mockResolvedValue(undefined),
            findAll: jest.fn(),
            findById: jest.fn(),
            findByEmail: jest.fn(),
          },
        },
        {
          provide: CustomerUniqueChecker,
          useValue: {
            isUnique: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: EmailUniqueChecker,
          useValue: {
            isUnique: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: EventPublisher,
          useValue: {
            mergeObjectContext: jest.fn(),
          },
        },
      ],
    }).compile();

    handler = module.get<CreateCustomerHandler>(CreateCustomerHandler);
    customerRepository = module.get('CUSTOMER_REPOSITORY');
    customerUniqueChecker = module.get(CustomerUniqueChecker);
    emailUniqueChecker = module.get(EmailUniqueChecker);
    eventPublisher = module.get(EventPublisher);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  it('should create customer when all checks pass', async () => {
    const mockCustomer = {
      id: 'generated-uuid-123',
      getUncommittedEvents: jest
        .fn()
        .mockReturnValue([{ type: 'CustomerCreatedEvent' }]),
      commit: jest.fn(),
    } as unknown as Customer;

    eventPublisher.mergeObjectContext.mockReturnValue(mockCustomer);

    const result = await handler.execute(validCommand);

    expect(customerRepository.nextId).toHaveBeenCalled();
    expect(customerUniqueChecker.isUnique).toHaveBeenCalledWith({
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: new Date('1990-01-01'),
    });
    expect(emailUniqueChecker.isUnique).toHaveBeenCalledWith(
      'john@example.com',
    );
    expect(eventPublisher.mergeObjectContext).toHaveBeenCalled();
    expect(mockCustomer.commit).toHaveBeenCalled();
    expect(customerRepository.saveEvents).toHaveBeenCalledWith(
      'generated-uuid-123',
      [{ type: 'CustomerCreatedEvent' }],
    );
    expect(result).toEqual(mockCustomer);
  });

  it('should throw when customer details are not unique', async () => {
    customerUniqueChecker.isUnique.mockResolvedValue(false);

    await expect(handler.execute(validCommand)).rejects.toThrow(
      BusinessRuleValidationException,
    );
    await expect(handler.execute(validCommand)).rejects.toThrow(
      'A customer with these personal details already exists',
    );
  });

  it('should throw when email is not unique', async () => {
    emailUniqueChecker.isUnique.mockResolvedValue(false);

    await expect(handler.execute(validCommand)).rejects.toThrow(
      BusinessRuleValidationException,
    );
    await expect(handler.execute(validCommand)).rejects.toThrow(
      'This email address is already registered',
    );
  });

  it('should propagate repository errors', async () => {
    customerRepository.nextId.mockRejectedValue(
      new Error('DB connection failed'),
    );

    await expect(handler.execute(validCommand)).rejects.toThrow(
      'DB connection failed',
    );
  });
});

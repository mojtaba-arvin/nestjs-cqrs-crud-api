import { Test, TestingModule } from '@nestjs/testing';
import { AggregateRoot, EventPublisher, IEvent } from '@nestjs/cqrs';
import { CreateCustomerHandler } from './create-customer.handler';
import { CreateCustomerCommand } from '../command/create-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerUniqueChecker } from '../services/customer-unique-checker';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { ConflictException } from '@nestjs/common';
import { mockLogger } from '../../../test/mocks/logger.mock';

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
            save: jest.fn().mockResolvedValue(undefined),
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
        {
          provide: 'ILogger',
          useValue: mockLogger,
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
    // Mock the mergeObjectContext to return a basic mock
    const mockAggregate = {
      commit: jest.fn(),
      getUncommittedEvents: jest.fn().mockReturnValue([]),
      getCustomer: jest.fn().mockReturnValue({
        id: 'generated-uuid-123',
        ...validCommand,
      }),
    } as unknown as jest.Mocked<AggregateRoot<IEvent>>;

    eventPublisher.mergeObjectContext.mockReturnValue(mockAggregate);

    const result = await handler.execute(validCommand);

    // Basic assertions
    expect(customerUniqueChecker.isUnique).toHaveBeenCalled();
    expect(emailUniqueChecker.isUnique).toHaveBeenCalled();
    expect(customerRepository.nextId).toHaveBeenCalled();
    expect(customerRepository.save).toHaveBeenCalled();

    // Verify response structure
    expect(result).toEqual(
      expect.objectContaining({
        id: 'generated-uuid-123',
        firstName: validCommand.firstName,
        lastName: validCommand.lastName,
      }),
    );
  });

  it('should throw when customer details are not unique', async () => {
    customerUniqueChecker.isUnique.mockResolvedValue(false);

    await expect(handler.execute(validCommand)).rejects.toThrow(
      ConflictException,
    );
    await expect(handler.execute(validCommand)).rejects.toThrow(
      'A customer with these personal details already exists',
    );
  });

  it('should throw when email is not unique', async () => {
    emailUniqueChecker.isUnique.mockResolvedValue(false);

    await expect(handler.execute(validCommand)).rejects.toThrow(
      ConflictException,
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

import { Test } from '@nestjs/testing';
import { EventPublisher } from '@nestjs/cqrs';
import { UpdateCustomerHandler } from './update-customer.handler';
import { UpdateCustomerCommand } from '../command/update-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { mockLogger } from '../../../test/mocks/logger.mock';
import { CustomerResponseDto } from '../../interface/dtos/customer-response.dto';

describe('UpdateCustomerHandler', () => {
  let handler: UpdateCustomerHandler;
  let repository: jest.Mocked<CustomerRepository>;
  let publisher: jest.Mocked<EventPublisher>;
  let emailChecker: jest.Mocked<EmailUniqueChecker>;

  const mockCustomerId = '123e4567-e89b-12d3-a456-426614174000';
  const existingEmail = 'existing@example.com';
  const newEmail = 'new@example.com';

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UpdateCustomerHandler,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: {
            findById: jest.fn(),
            saveEvents: jest.fn(),
          },
        },
        {
          provide: EventPublisher,
          useValue: {
            mergeObjectContext: jest.fn(),
          },
        },
        {
          provide: EmailUniqueChecker,
          useValue: {
            isUnique: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: 'ILogger',
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<UpdateCustomerHandler>(UpdateCustomerHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
    publisher = module.get(EventPublisher);
    emailChecker = module.get(EmailUniqueChecker);
  });

  it('should update customer successfully', async () => {
    // Arrange
    const existingCustomer = { email: existingEmail, firstName: 'John' };
    const updatedFields = { email: newEmail, firstName: 'UpdatedName' };

    const mockAggregate = {
      getCustomer: jest.fn().mockReturnValue(existingCustomer),
      update: jest.fn(),
      getUncommittedEvents: jest.fn().mockReturnValue(['event1']),
      commit: jest.fn(),
    } as unknown as CustomerAggregate;

    repository.findById.mockResolvedValue(mockAggregate);
    publisher.mergeObjectContext.mockReturnValue(mockAggregate);
    emailChecker.isUnique.mockResolvedValue(true);

    const command = new UpdateCustomerCommand(mockCustomerId, updatedFields);

    // Act
    const result = await handler.execute(command);

    // Assert
    expect(repository.findById).toHaveBeenCalledWith(mockCustomerId);
    expect(emailChecker.isUnique).toHaveBeenCalledWith(newEmail);
    expect(mockAggregate.update).toHaveBeenCalledWith(updatedFields);
    expect(mockAggregate.commit).toHaveBeenCalled();
    expect(repository.saveEvents).toHaveBeenCalledWith(mockCustomerId, [
      'event1',
    ]);
    expect(result).toEqual(
      new CustomerResponseDto(mockAggregate.getCustomer()),
    );
  });

  describe('should throw when email is not unique', () => {
    it('for duplicate email', async () => {
      // Arrange
      const mockAggregate = {
        getCustomer: jest.fn().mockReturnValue({ email: existingEmail }),
      } as unknown as CustomerAggregate;

      repository.findById.mockResolvedValue(mockAggregate);
      emailChecker.isUnique.mockResolvedValue(false);

      const command = new UpdateCustomerCommand(mockCustomerId, {
        email: 'duplicate@example.com',
      });

      // Act & Assert
      await expect(handler.execute(command)).rejects.toThrow(ConflictException);
      expect(emailChecker.isUnique).toHaveBeenCalledWith(
        'duplicate@example.com',
      );
    });
  });

  it('should throw NotFoundException when customer not found', async () => {
    repository.findById.mockResolvedValue(null);
    const command = new UpdateCustomerCommand(mockCustomerId, {
      firstName: 'nobody',
    });
    await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
  });

  describe('should not check email uniqueness', () => {
    it('when email is not changed', async () => {
      // Arrange
      const mockAggregate = {
        getCustomer: jest.fn().mockReturnValue({ email: existingEmail }),
        update: jest.fn(),
        getUncommittedEvents: jest.fn().mockReturnValue([]),
        commit: jest.fn(),
      } as unknown as CustomerAggregate;

      repository.findById.mockResolvedValue(mockAggregate);
      publisher.mergeObjectContext.mockReturnValue(mockAggregate);

      const command = new UpdateCustomerCommand(mockCustomerId, {
        email: existingEmail, // Same as current email
      });

      // Act
      await handler.execute(command);

      // Assert
      expect(emailChecker.isUnique).not.toHaveBeenCalled();
      expect(mockAggregate.update).toHaveBeenCalledWith({
        email: existingEmail,
      });
    });

    it('when updating non-email fields', async () => {
      // Arrange
      const mockAggregate = {
        getCustomer: jest.fn().mockReturnValue({ email: existingEmail }),
        update: jest.fn(),
        getUncommittedEvents: jest.fn().mockReturnValue([]),
        commit: jest.fn(),
      } as unknown as CustomerAggregate;

      repository.findById.mockResolvedValue(mockAggregate);
      publisher.mergeObjectContext.mockReturnValue(mockAggregate);

      const command = new UpdateCustomerCommand(mockCustomerId, {
        firstName: 'NewName', // No email change
      });

      // Act
      await handler.execute(command);

      // Assert
      expect(emailChecker.isUnique).not.toHaveBeenCalled();
    });
  });
});

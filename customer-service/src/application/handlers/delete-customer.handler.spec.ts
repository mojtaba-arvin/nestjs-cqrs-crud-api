import { Test } from '@nestjs/testing';
import { EventPublisher } from '@nestjs/cqrs';
import { DeleteCustomerHandler } from './delete-customer.handler';
import { DeleteCustomerCommand } from '../command/delete-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { NotFoundException } from '@nestjs/common';
import { mockLogger } from '../../../test/mocks/logger.mock';

describe('DeleteCustomerHandler', () => {
  let handler: DeleteCustomerHandler;
  let repository: jest.Mocked<CustomerRepository>;
  let publisher: jest.Mocked<EventPublisher>;

  const mockCustomerId = '123e4567-e89b-12d3-a456-426614174000';

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        DeleteCustomerHandler,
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
          provide: 'ILogger',
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<DeleteCustomerHandler>(DeleteCustomerHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
    publisher = module.get(EventPublisher);
  });

  it('should successfully delete customer', async () => {
    // Arrange
    const mockAggregate = {
      delete: jest.fn(),
      getUncommittedEvents: jest.fn().mockReturnValue([]),
      commit: jest.fn(),
    } as unknown as CustomerAggregate;

    repository.findById.mockResolvedValue(mockAggregate);
    publisher.mergeObjectContext.mockReturnValue(mockAggregate);

    const command = new DeleteCustomerCommand(mockCustomerId);

    // Act
    await handler.execute(command);

    // Assert
    expect(repository.findById).toHaveBeenCalledWith(mockCustomerId);
    expect(mockAggregate.delete).toHaveBeenCalled();
    expect(publisher.mergeObjectContext).toHaveBeenCalledWith(mockAggregate);
    expect(mockAggregate.commit).toHaveBeenCalled();
    expect(repository.saveEvents).toHaveBeenCalledWith(mockCustomerId, []);
  });

  it('should throw NotFoundException when customer not found', async () => {
    // Arrange
    repository.findById.mockResolvedValue(null);
    const command = new DeleteCustomerCommand(mockCustomerId);

    // Act & Assert
    await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    expect(repository.findById).toHaveBeenCalledWith(mockCustomerId);
  });

  it('should rethrow errors from repository', async () => {
    // Arrange
    const testError = new Error('Test error');
    repository.findById.mockRejectedValue(testError);
    const command = new DeleteCustomerCommand(mockCustomerId);

    // Act & Assert
    await expect(handler.execute(command)).rejects.toThrow(testError);
  });
});

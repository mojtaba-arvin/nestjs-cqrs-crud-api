import { Test, TestingModule } from '@nestjs/testing';
import { GetCustomerHandler } from './get-customer.handler';
import { GetCustomerQuery } from '../queries/get-customer.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { NotFoundException } from '@nestjs/common';
import { mockLogger } from '../../../test/mocks/logger.mock';

describe('GetCustomerHandler', () => {
  let handler: GetCustomerHandler;
  let repository: jest.Mocked<CustomerRepository>;

  const mockCustomerId = '123e4567-e89b-12d3-a456-426614174000';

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
        {
          provide: 'ILogger',
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<GetCustomerHandler>(GetCustomerHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
  });

  it('should return Customer DTO when found', async () => {
    // Arrange
    const mockCustomer = {
      getCustomer: jest.fn().mockReturnValue({
        id: mockCustomerId,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        dateOfBirth: new Date('1990-01-01'),
        phone: '+123456789',
        bankAccount: 'DE44500105175407324931',
      }),
    };

    repository.findById.mockResolvedValue(mockCustomer as any);
    const query = new GetCustomerQuery(mockCustomerId);

    // Act
    const result = await handler.execute(query);

    // Assert
    expect(repository.findById).toHaveBeenCalledWith(mockCustomerId);
    expect(result).toEqual({
      id: mockCustomerId,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      dateOfBirth: expect.any(Date),
      phone: '+123456789',
      bankAccount: 'DE44500105175407324931',
    });
  });

  it('should throw NotFoundException when customer not found', async () => {
    // Arrange
    repository.findById.mockResolvedValue(null);
    const query = new GetCustomerQuery(mockCustomerId);

    // Act & Assert
    await expect(handler.execute(query)).rejects.toThrow(NotFoundException);
  });
});

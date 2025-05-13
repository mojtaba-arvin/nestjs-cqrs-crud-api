import { Test } from '@nestjs/testing';
import { GetAllCustomersHandler } from './get-all-customers.handler';
import { GetAllCustomersQuery } from '../queries/get-all-customers.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { mockLogger } from '../../../test/mocks/logger.mock';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { PaginatedResponseDto } from '../../interface/dtos/pagination-response.dto';

describe('GetAllCustomersHandler', () => {
  let handler: GetAllCustomersHandler;
  let repository: jest.Mocked<CustomerRepository>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        GetAllCustomersHandler,
        {
          provide: 'CUSTOMER_REPOSITORY',
          useValue: {
            findAll: jest.fn(),
            count: jest.fn(),
          },
        },
        {
          provide: 'ILogger',
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<GetAllCustomersHandler>(GetAllCustomersHandler);
    repository = module.get('CUSTOMER_REPOSITORY');
  });
  it('should return all customers', async () => {
    // Arrange
    const mockCustomers = [
      {
        getCustomer: jest.fn().mockReturnValue({
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          dateOfBirth: new Date('1990-01-01'),
          phone: '+123456789',
          bankAccount: 'DE44500105175407324931',
        }),
        getId: jest.fn().mockReturnValue('1'),
        equals: jest.fn(),
        commit: jest.fn(),
        uncommit: jest.fn(),
        getUncommittedEvents: jest.fn().mockReturnValue([]),
      },
      {
        getCustomer: jest.fn().mockReturnValue({
          id: '2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
          dateOfBirth: new Date('1992-02-02'),
          phone: '+987654321',
          bankAccount: 'GB29NWBK60161331926819',
        }),
        getId: jest.fn().mockReturnValue('2'),
        equals: jest.fn(),
        commit: jest.fn(),
        uncommit: jest.fn(),
        getUncommittedEvents: jest.fn().mockReturnValue([]),
      },
    ] as unknown as CustomerAggregate[];

    repository.findAll.mockResolvedValue(mockCustomers);
    repository.count.mockResolvedValue(2);
    const query = new GetAllCustomersQuery();

    // Act
    const result = await handler.execute(query);

    // Assert
    expect(repository.findAll).toHaveBeenCalled();
    expect(repository.count).toHaveBeenCalled();

    // Verify the structure matches PaginatedResponseDto
    expect(result).toBeInstanceOf(PaginatedResponseDto);
    expect(result).toEqual(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({
            id: '1',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
          }),
          expect.objectContaining({
            id: '2',
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
          }),
        ]),
        pagination: {
          total: 2,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
        success: true,
        statusCode: 200,
        message: 'Data retrieved successfully',
      }),
    );
  });

  it('should return empty array when no customers exist', async () => {
    // Arrange
    repository.findAll.mockResolvedValue([]);
    const query = new GetAllCustomersQuery();

    // Act
    const result = await handler.execute(query);

    // Assert
    expect(repository.findAll).toHaveBeenCalled();
    expect(result.data).toEqual([]);
  });
});

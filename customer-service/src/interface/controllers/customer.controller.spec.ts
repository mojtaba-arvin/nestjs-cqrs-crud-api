import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CustomerController } from './customer.controller';
import { GetAllCustomersQuery } from '../../application/queries/get-all-customers.query';
import { CreateCustomerCommand } from '../../application/command/create-customer.command';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';
import { PaginationParamsDto } from '../dtos/pagination-params.dto';

describe('CustomerController', () => {
  let controller: CustomerController;
  let commandBus: jest.Mocked<CommandBus>;
  let queryBus: jest.Mocked<QueryBus>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [
        {
          provide: CommandBus,
          useValue: {
            execute: jest.fn(),
          },
        },
        {
          provide: QueryBus,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    commandBus = module.get<CommandBus>(CommandBus) as jest.Mocked<CommandBus>;
    queryBus = module.get<QueryBus>(QueryBus) as jest.Mocked<QueryBus>;
  });

  describe('POST /customers', () => {
    it('should return a customer object with valid UUID', async () => {
      const mockCustomer = { id: '123e4567-e89b-12d3-a456-426614174000' };
      commandBus.execute.mockResolvedValue(mockCustomer);

      const createDto: CreateCustomerDto = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        email: 'john@example.com',
        phone: '+14155552671',
        bankAccount: 'GB82WEST12345698765432',
      };

      const result = await controller.create(createDto);
      expect(result).toEqual(mockCustomer);
      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.any(CreateCustomerCommand),
      );
    });

    it('should properly convert date string to Date object', async () => {
      const createDto: CreateCustomerDto = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        email: 'john@example.com',
        phone: '+14155552671',
        bankAccount: 'GB82WEST12345698765432',
      };

      await controller.create(createDto);
      const executedCommand = commandBus.execute.mock
        .calls[0][0] as CreateCustomerCommand;
      expect(executedCommand.dateOfBirth).toBeInstanceOf(Date);
      expect(executedCommand.dateOfBirth.toISOString()).toContain('1990-01-01');
    });
  });

  describe('PUT /customers/:id', () => {
    it('should call UpdateCustomerHandler with id and update data', async () => {
      const mockId = '123e4567-e89b-12d3-a456-426614174000';
      const updateDto: UpdateCustomerDto = {
        firstName: 'Updated',
        email: 'updated@example.com',
      };

      await controller.update(mockId, updateDto);
      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          id: mockId,
          updates: expect.objectContaining({
            firstName: 'Updated',
            email: 'updated@example.com',
          }),
        }),
      );
    });
  });

  describe('DELETE /customers/:id', () => {
    it('should call DeleteCustomerHandler with id', async () => {
      const mockId = '123e4567-e89b-12d3-a456-426614174000';
      await controller.delete(mockId);
      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({ id: mockId }),
      );
    });

    it('should validate UUID parameter', async () => {
      const invalidId = 'invalid-id';

      await expect(controller.delete(invalidId)).rejects.toThrow();
    });
  });

  describe('GET /customers', () => {
    it('should call GetAllCustomersHandler', async () => {
      await controller.getAll(new PaginationParamsDto());
      expect(queryBus.execute).toHaveBeenCalledWith(
        expect.any(GetAllCustomersQuery),
      );
    });

    it('should pass pagination parameters', async () => {
      const limit = 10;
      const page = 1;
      await controller.getAll(new PaginationParamsDto());
      expect(queryBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({ pagination: { limit, page } }),
      );
    });
  });

  describe('GET /customers/:id', () => {
    it('should call GetCustomerHandler with id', async () => {
      const mockId = '123e4567-e89b-12d3-a456-426614174000';
      await controller.getById(mockId);
      expect(queryBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({ id: mockId }),
      );
    });
  });
});

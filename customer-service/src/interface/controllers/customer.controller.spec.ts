import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { CustomerController } from './customer.controller';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { validate as isUUID } from 'uuid';
import { Customer } from '../../domain/customer/customer.entity';

describe('CustomerController', () => {
  let controller: CustomerController;
  let commandBus: jest.Mocked<CommandBus>;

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
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    commandBus = module.get<CommandBus>(CommandBus) as jest.Mocked<CommandBus>;
  });

  describe('POST /customers', () => {
    const createDto: CreateCustomerDto = {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-01-01',
      email: 'john@example.com',
      phone: '+14155552671',
      bankAccount: 'DE44500105175407324931',
    };

    it('should return a customer object with valid UUID', async () => {
      const mockId = '123e4567-e89b-12d3-a456-426614174000';

      commandBus.execute.mockResolvedValue({
        id: mockId,
        ...createDto,
        dateOfBirth: new Date(createDto.dateOfBirth),
      });

      const result = await controller.create(createDto);

      expect(isUUID(result.id)).toBe(true);
      expect(result.firstName).toBe(createDto.firstName);
    });
  });

  it('should properly convert date string to Date object', async () => {
    const createDto: CreateCustomerDto = {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-01-01',
      email: 'john@example.com',
      phone: '+14155552671',
      bankAccount: 'DE44500105175407324931',
    };

    await controller.create(createDto);

    const executedCommand = commandBus.execute.mock.calls[0][0] as {
      dateOfBirth: Date;
    };
    expect(executedCommand.dateOfBirth).toBeInstanceOf(Date);
    expect(executedCommand.dateOfBirth.toISOString()).toContain('1990-01-01');
  });

  describe('PUT /customers/:id', () => {
    const customerId = '123e4567-e89b-12d3-a456-426614174000';
    const updateDto: UpdateCustomerDto = {
      firstName: 'Updated',
      email: 'updated@example.com',
    };

    it('should call UpdateCustomerHandler with id and update data', async () => {
      const mockUpdatedCustomer = Customer.create(customerId, {
        firstName: 'Updated',
        lastName: 'Doe',
        dateOfBirth: new Date('1990-01-01'),
        email: 'updated@example.com',
        phone: '+14155552671',
        bankAccount: 'DE44500105175407324931',
      });
      commandBus.execute.mockResolvedValue(mockUpdatedCustomer);
      const result = await controller.update(customerId, updateDto);
      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          id: customerId,
          updates: {
            firstName: 'Updated',
            email: 'updated@example.com',
          },
        }),
      );
      expect(result).toEqual(mockUpdatedCustomer);
    });

    it('should validate UUID parameter', async () => {
      const invalidId = 'invalid-id';
      await expect(controller.update(invalidId, updateDto)).rejects.toThrow();
    });
  });

  describe('DELETE /customers/:id', () => {
    const customerId = '123e4567-e89b-12d3-a456-426614174000';

    it('should call DeleteCustomerHandler with id', async () => {
      commandBus.execute.mockResolvedValue(undefined);

      await controller.delete(customerId);

      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          id: customerId,
        }),
      );
    });

    it('should validate UUID parameter', async () => {
      const invalidId = 'invalid-id';

      await expect(controller.delete(invalidId)).rejects.toThrow();
    });
  });
});

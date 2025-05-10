import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { CustomerController } from './customer.controller';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { validate as isUUID } from 'uuid';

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
});

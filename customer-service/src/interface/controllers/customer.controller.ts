import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { CreateCustomerCommand } from '../../application/command/create-customer.command';
import { ApiTags } from '@nestjs/swagger';
import { CreateCustomerDocs } from '../docs/customer.docs';

@ApiTags('Customers')
@Controller('customers')
export class CustomerController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @CreateCustomerDocs()
  async create(@Body() createCustomerDto: CreateCustomerDto) {
    const command = new CreateCustomerCommand(
      createCustomerDto.firstName,
      createCustomerDto.lastName,
      new Date(createCustomerDto.dateOfBirth),
      createCustomerDto.email,
      createCustomerDto.phone,
      createCustomerDto.bankAccount,
    );

    return this.commandBus.execute(command);
  }
}

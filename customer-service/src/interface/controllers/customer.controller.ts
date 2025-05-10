import {
  Controller,
  Post,
  Put,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';
import { CreateCustomerCommand } from '../../application/command/create-customer.command';
import { UpdateCustomerCommand } from '../../application/command/update-customer.command';
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from '@nestjs/swagger';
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

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a customer' })
  @ApiParam({ name: 'id', type: String, description: 'Customer ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Customer successfully updated',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Customer not found',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    const command = new UpdateCustomerCommand(id, {
      firstName: updateCustomerDto.firstName,
      lastName: updateCustomerDto.lastName,
      dateOfBirth: updateCustomerDto.dateOfBirth
        ? new Date(updateCustomerDto.dateOfBirth)
        : undefined,
      email: updateCustomerDto.email,
      phone: updateCustomerDto.phone,
      bankAccount: updateCustomerDto.bankAccount,
    });

    return this.commandBus.execute(command);
  }
}

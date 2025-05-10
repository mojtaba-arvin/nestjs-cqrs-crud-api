import {
  Controller,
  Post,
  Put,
  Delete,
  Get,
  Query,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags } from '@nestjs/swagger';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';
import { CreateCustomerCommand } from '../../application/command/create-customer.command';
import { UpdateCustomerCommand } from '../../application/command/update-customer.command';
import { DeleteCustomerCommand } from '../../application/command/delete-customer.command';
import { GetCustomerQuery } from '../../application/queries/get-customer.query';
import { GetAllCustomersQuery } from '../../application/queries/get-all-customers.query';
import {
  CreateCustomerDocs,
  DeleteCustomerDocs,
  UpdateCustomerDocs,
  GetCustomerDocs,
  GetAllCustomersDocs,
} from '../docs/customer.docs';

@ApiTags('Customers')
@Controller('customers')
export class CustomerController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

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
  @UpdateCustomerDocs()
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

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @DeleteCustomerDocs()
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.commandBus.execute(new DeleteCustomerCommand(id));
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @GetAllCustomersDocs()
  async getAll(
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.queryBus.execute(new GetAllCustomersQuery({ limit, offset }));
  }

  @Get(':id')
  @GetCustomerDocs()
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.queryBus.execute(new GetCustomerQuery(id));
  }
}

import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { CustomerResponseDto } from '../dtos/customer-response.dto';

export function CreateCustomerDocs() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new customer' }),
    ApiBody({ type: CreateCustomerDto }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Customer successfully created',
      type: CustomerResponseDto,
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid input data',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Customer already exists',
    }),
  );
}

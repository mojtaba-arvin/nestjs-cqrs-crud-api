import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiExtraModels,
  ApiOkResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';
import { CustomerResponseDto } from '../dtos/customer-response.dto';
import { PaginatedResponseDto } from '../dtos/pagination-response.dto';
import { PaginationMeta } from '../dtos/pagination-meta.dto';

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

export function UpdateCustomerDocs() {
  return applyDecorators(
    ApiOperation({ summary: 'Update a customer' }),
    ApiParam({ name: 'id', type: String, description: 'Customer ID' }),
    ApiBody({ type: UpdateCustomerDto }),
    ApiOkResponse({
      description: 'Customer successfully updated',
      type: CustomerResponseDto,
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid input data',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Customer not found',
    }),
  );
}

export function DeleteCustomerDocs() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete a customer' }),
    ApiParam({ name: 'id', type: String, description: 'Customer ID' }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Customer successfully deleted',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Customer not found',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid customer ID',
    }),
  );
}

export function GetCustomerDocs() {
  return applyDecorators(
    ApiOperation({ summary: 'Get customer by ID' }),
    ApiParam({ name: 'id', type: String, description: 'Customer ID' }),
    ApiOkResponse({
      description: 'Customer retrieved successfully',
      type: CustomerResponseDto,
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Customer not found',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid customer ID',
    }),
  );
}

export function GetAllCustomersDocs() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all customers with pagination' }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiExtraModels(PaginationMeta, PaginatedResponseDto, CustomerResponseDto),
    ApiOkResponse({
      description: 'Paginated list of customers',
      schema: {
        allOf: [
          { $ref: getSchemaPath(PaginatedResponseDto) },
          {
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(CustomerResponseDto) },
              },
            },
          },
        ],
      },
    }),
  );
}

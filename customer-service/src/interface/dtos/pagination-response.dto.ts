import { ApiProperty, ApiExtraModels } from '@nestjs/swagger';
import { HttpStatus } from '@nestjs/common';
import { PaginationMeta } from './pagination-meta.dto';
import { CustomerResponseDto } from './customer-response.dto';

@ApiExtraModels(PaginationMeta)
export class PaginatedResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Data retrieved successfully' })
  message: string;

  @ApiProperty({ example: HttpStatus.OK })
  statusCode: number;

  @ApiProperty({
    type: 'array',
    items: { type: 'object' },
  })
  data: CustomerResponseDto[];

  @ApiProperty({ type: PaginationMeta })
  pagination: PaginationMeta;

  constructor(
    data: CustomerResponseDto[],
    pagination: {
      total: number;
      page: number;
      limit: number;
    },
    message = 'Data retrieved successfully',
    statusCode = HttpStatus.OK,
  ) {
    this.success = true;
    this.message = message;
    this.statusCode = statusCode;
    this.data = data;
    this.pagination = {
      ...pagination,
      totalPages: Math.ceil(pagination.total / pagination.limit),
    };
  }
}

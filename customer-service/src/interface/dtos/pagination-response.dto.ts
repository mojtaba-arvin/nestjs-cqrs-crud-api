import { ApiProperty } from '@nestjs/swagger';
import { HttpStatus } from '@nestjs/common';

export class PaginatedResponseDto<T> {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty()
  statusCode: number;

  @ApiProperty({ isArray: true })
  data: T[];

  @ApiProperty()
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };

  constructor(
    data: T[],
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

// pagination-params.dto.ts
import { IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PaginationParamsDto {
  @ApiProperty({ default: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page: number = 1;

  @ApiProperty({ default: 10, minimum: 1, maximum: 30 })
  @IsInt()
  @Min(1)
  @Max(30)
  @Type(() => Number)
  limit: number = 10;
}

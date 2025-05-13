import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';

@Injectable()
export class CreateCustomerValidationPipe implements PipeTransform {
  async transform(value: any) {
    const dto = plainToInstance(UpdateCustomerDto, value);

    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }

    return dto;
  }
}

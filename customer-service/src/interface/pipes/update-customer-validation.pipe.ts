import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';

@Injectable()
export class UpdateCustomerValidationPipe implements PipeTransform {
  async transform(value: any) {
    const dto = plainToInstance(UpdateCustomerDto, value);

    const hasAtLeastOneField = Object.values(dto).some(
      (val) => val !== undefined && val !== null && val !== '',
    );

    if (!hasAtLeastOneField) {
      throw new BadRequestException('At least one field must be filled.');
    }

    const allowedFields = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'email',
      'phone',
      'bankAccount',
    ];
    const incomingFields = Object.keys(dto);
    const extraFields = incomingFields.filter(
      (field) => !allowedFields.includes(field),
    );
    const hasExtraFields = extraFields.length === 0;

    if (!hasExtraFields) {
      throw new BadRequestException(
        `Allowed fields: ${allowedFields.join(', ')}. Extra fields are not permitted.`,
      );
    }

    return dto;
  }
}

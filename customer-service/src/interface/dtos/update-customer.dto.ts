import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsDateString,
  IsEmail,
  IsOptional,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'atLeastOneField', async: false })
class AtLeastOneFieldConstraint implements ValidatorConstraintInterface {
  validate(value: any, validationArguments?: ValidationArguments): boolean {
    const object = validationArguments?.object as Record<string, any>;
    return Object.keys(object).some(
      (key) =>
        key !== 'atLeastOneField' &&
        object[key] !== undefined &&
        object[key] !== null &&
        object[key] !== '',
    );
  }

  defaultMessage(args: ValidationArguments): string {
    return 'At least one field must be filled.';
  }
}

export class UpdateCustomerDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ format: 'date', required: false })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bankAccount?: string;

  @Validate(AtLeastOneFieldConstraint)
  atLeastOneField?: boolean;
}

import { ApiProperty } from '@nestjs/swagger';
import { Customer } from '../../domain/customer/customer.entity';

export class CustomerResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty({ format: 'date' })
  dateOfBirth: Date;

  @ApiProperty()
  email: string;

  @ApiProperty()
  phone: string;

  @ApiProperty()
  bankAccount: string;

  constructor(customer: Customer) {
    this.id = customer.id;
    this.firstName = customer.firstName;
    this.lastName = customer.lastName;
    this.dateOfBirth = customer.dateOfBirth;
    this.email = customer.email;
    this.phone = customer.phone;
    this.bankAccount = customer.bankAccount;
  }
}

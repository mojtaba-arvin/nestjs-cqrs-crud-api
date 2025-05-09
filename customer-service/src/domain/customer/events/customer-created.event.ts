import { IEvent } from '@nestjs/cqrs'; // IEvent interface from @nestjs/cqrs package
import { Customer } from '../customer.entity';

export class CustomerCreatedEvent implements IEvent {
  public readonly payload: {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    email: string;
    phone: string;
    bankAccount: string;
  };

  constructor(customer: Customer) {
    this.payload = {
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      dateOfBirth: customer.dateOfBirth,
      email: customer.email,
      phone: customer.phone,
      bankAccount: customer.bankAccount,
    };
  }
}

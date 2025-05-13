import { IEvent } from '@nestjs/cqrs';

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

  constructor(customer: {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    email: string;
    phone: string;
    bankAccount: string;
  }) {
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

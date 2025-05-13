import { IEvent } from '@nestjs/cqrs';

export class CustomerUpdatedEvent implements IEvent {
  public readonly updatedFields: Partial<{
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    email: string;
    phone: string;
    bankAccount: string;
  }>;

  constructor(
    public readonly customerId: string,
    changes: Partial<{
      firstName: string;
      lastName: string;
      dateOfBirth: Date;
      email: string;
      phone: string;
      bankAccount: string;
    }>,
  ) {
    this.updatedFields = { ...changes };
  }
}

import { Email } from '../../common/validations/email.validator';
import { PhoneNumber } from '../../common/validations/phone-number.validator';
import { BankAccountNumber } from '../../common/validations/bank-account.validator';
import { validate as isUUID } from 'uuid';

export interface CustomerUpdateFields {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: Date;
  email?: string;
  phone?: string;
  bankAccount?: string;
}

export class UpdateCustomerCommand {
  constructor(
    public readonly id: string,
    public readonly updates: CustomerUpdateFields,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!isUUID(this.id)) {
      throw new Error('Invalid UUID format');
    }

    if (Object.keys(this.updates).length === 0) {
      throw new Error('At least one update field must be provided');
    }

    // Validate individual fields if they exist in updates
    if (this.updates.email) new Email(this.updates.email);
    if (this.updates.phone) new PhoneNumber(this.updates.phone);
    if (this.updates.bankAccount)
      new BankAccountNumber(this.updates.bankAccount);

    if (this.updates.firstName && !this.updates.firstName.trim()) {
      throw new Error('First name cannot be empty');
    }

    if (this.updates.lastName && !this.updates.lastName.trim()) {
      throw new Error('Last name cannot be empty');
    }

    if (this.updates.dateOfBirth && this.updates.dateOfBirth > new Date()) {
      throw new Error('Date of birth cannot be in the future');
    }
  }
}

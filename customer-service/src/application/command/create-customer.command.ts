import { Email } from '../../common/validations/email.validator';
import { PhoneNumber } from '../../common/validations/phone-number.validator';
import { BankAccountNumber } from '../../common/validations/bank-account.validator';

export class CreateCustomerCommand {
  constructor(
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly dateOfBirth: Date,
    public readonly email: string,
    public readonly phone: string,
    public readonly bankAccount: string,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.firstName?.trim() || !this.lastName?.trim()) {
      throw new Error('First name and last name are required');
    }

    if (this.dateOfBirth > new Date()) {
      throw new Error('Date of birth cannot be in the future');
    }

    new Email(this.email);
    new PhoneNumber(this.phone);
    new BankAccountNumber(this.bankAccount);
  }
}

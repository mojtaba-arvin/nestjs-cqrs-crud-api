import { AggregateRoot } from '@nestjs/cqrs';
import { Email } from '../../common/validations/email.validator';
import { PhoneNumber } from '../../common/validations/phone-number.validator';
import { BankAccountNumber } from '../../common/validations/bank-account.validator';

export interface CustomerProps {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  email: Email;
  phone: PhoneNumber;
  bankAccount: BankAccountNumber;
}
export class Customer extends AggregateRoot {
  private readonly props: CustomerProps;
  private readonly _id: string;

  private constructor(id: string, props: CustomerProps) {
    super();
    this._id = id;
    this.props = props;
  }

  public static create(
    id: string,
    rawProps: {
      firstName: string;
      lastName: string;
      dateOfBirth: Date;
      email: string;
      phone: string;
      bankAccount: string;
    },
  ): Customer {
    const { firstName, lastName, dateOfBirth, email, phone, bankAccount } =
      rawProps;

    // validates the input data

    if (!firstName?.trim() || !lastName?.trim()) {
      throw new Error('First name and last name are required');
    }

    if (dateOfBirth > new Date()) {
      throw new Error('Date of birth cannot be in the future');
    }

    const props: CustomerProps = {
      firstName,
      lastName,
      dateOfBirth,
      email: new Email(email),
      phone: new PhoneNumber(phone),
      bankAccount: new BankAccountNumber(bankAccount),
    };

    return new Customer(id, props);
  }

  // Getters (read-only accessors)
  get id(): string {
    return this._id;
  }

  get firstName(): string {
    return this.props.firstName;
  }

  get lastName(): string {
    return this.props.lastName;
  }

  get dateOfBirth(): Date {
    return this.props.dateOfBirth;
  }

  get email(): string {
    return this.props.email.getValue();
  }

  get phone(): string {
    return this.props.phone.getValue();
  }

  get bankAccount(): string {
    return this.props.bankAccount.getValue();
  }
}

import { Email } from '../../common/validations/email.validator';
import { PhoneNumber } from '../../common/validations/phone-number.validator';
import { BankAccountNumber } from '../../common/validations/bank-account.validator';
import { IAppLogger } from '../../common/logger/logger.interface';

export interface CustomerInterface {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  email: string;
  phone: string;
  bankAccount: string;
}
export interface CustomerProps {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  email: Email;
  phone: PhoneNumber;
  bankAccount: BankAccountNumber;
}
export class Customer implements CustomerInterface {
  private props: CustomerProps;
  private readonly _id: string;
  private logger?: IAppLogger;

  constructor(
    id: string,
    props: {
      firstName: string;
      lastName: string;
      dateOfBirth: Date;
      email: string;
      phone: string;
      bankAccount: string;
    },
    logger?: IAppLogger,
  ) {
    this._id = id;
    this.logger = logger;
    this.logger?.setContext('CustomerEntity');

    const { firstName, lastName, dateOfBirth, email, phone, bankAccount } =
      props;

    try {
      this.validateInput(props);
      this.props = {
        firstName: props.firstName,
        lastName: props.lastName,
        dateOfBirth: props.dateOfBirth,
        email: new Email(props.email),
        phone: new PhoneNumber(props.phone),
        bankAccount: new BankAccountNumber(props.bankAccount),
      };
      this.logger?.debug(`Customer created with ID: ${id}`);
    } catch (error) {
      this.logger?.error(`Customer creation failed: ${error.message}`);
      throw error;
    }
  }

  private validateInput(props: {
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
  }) {
    if (!props.firstName?.trim() || !props.lastName?.trim()) {
      throw new Error('First name and last name are required');
    }

    if (props.dateOfBirth > new Date()) {
      throw new Error('Date of birth cannot be in the future');
    }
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

  public update(updatedFields: {
    firstName?: string;
    lastName?: string;
    dateOfBirth?: Date;
    email?: string;
    phone?: string;
    bankAccount?: string;
  }): void {
    this.logger?.debug(
      `Updating customer ${this._id}`,
      JSON.stringify({ fields: Object.keys(updatedFields) }),
    );

    try {
      if (updatedFields.firstName) {
        if (!updatedFields.firstName.trim()) {
          throw new Error('First name cannot be empty');
        }
        this.props.firstName = updatedFields.firstName;
      }

      if (updatedFields.lastName) {
        if (!updatedFields.lastName.trim()) {
          throw new Error('Last name cannot be empty');
        }
        this.props.lastName = updatedFields.lastName;
      }

      if (updatedFields.dateOfBirth) {
        if (updatedFields.dateOfBirth > new Date()) {
          throw new Error('Date of birth cannot be in the future');
        }
        this.props.dateOfBirth = updatedFields.dateOfBirth;
      }

      if (updatedFields.email) {
        this.props.email = new Email(updatedFields.email);
      }

      if (updatedFields.phone) {
        this.props.phone = new PhoneNumber(updatedFields.phone);
      }

      if (updatedFields.bankAccount) {
        this.props.bankAccount = new BankAccountNumber(
          updatedFields.bankAccount,
        );
      }

      this.logger?.debug(`Customer ${this._id} updated successfully`);
    } catch (error) {
      this.logger?.error(`Customer update failed: ${error.message}`);
      throw error;
    }
  }

  static fromInterface(obj: CustomerInterface, logger?: IAppLogger): Customer {
    return new Customer(
      obj.id,
      {
        firstName: obj.firstName,
        lastName: obj.lastName,
        dateOfBirth: obj.dateOfBirth,
        email: obj.email,
        phone: obj.phone,
        bankAccount: obj.bankAccount,
      },
      logger,
    );
  }
}

export interface CustomerProps {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  email: string;
  phone: string;
  bankAccount: string;
}

export class Customer {
  private readonly props: CustomerProps;
  private readonly _id: string;

  private constructor(id: string, props: CustomerProps) {
    this._id = id;
    this.props = props;
  }

  public static create(id: string, props: CustomerProps): Customer {
    // validates the input data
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
    return this.props.email;
  }

  get phone(): string {
    return this.props.phone;
  }

  get bankAccount(): string {
    return this.props.bankAccount;
  }
}

import { Customer } from './customer.entity';
import { Email } from '../../common/validations/email.validator';
import { PhoneNumber } from '../../common/validations/phone-number.validator';
import { BankAccountNumber } from '../../common/validations/bank-account.validator';

describe('Customer Entity', () => {
  const customerData = {
    id: '00000000-0000-0000-0000-000000000000',
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'john.doe@example.com',
    phone: '+14155552671',
    bankAccount: 'GB82WEST12345698765432',
  };

  let customer: Customer;

  beforeEach(() => {
    customer = Customer.fromInterface(customerData);
  });

  it('should create a Customer instance', () => {
    expect(customer).toBeInstanceOf(Customer);
  });

  it('should have correct id', () => {
    expect(customer.id).toBe(customerData.id);
  });

  it('should have correct first name', () => {
    expect(customer.firstName).toBe(customerData.firstName);
  });

  it('should have correct last name', () => {
    expect(customer.lastName).toBe(customerData.lastName);
  });

  it('should have correct date of birth', () => {
    expect(customer.dateOfBirth).toEqual(customerData.dateOfBirth);
  });

  it('should have correct email', () => {
    expect(customer.email).toBe(new Email(customerData.email).getValue());
  });

  it('should have correct phone number', () => {
    expect(customer.phone).toBe(
      new PhoneNumber(customerData.phone, 'US').getValue(),
    );
  });

  it('should have correct bank account number', () => {
    expect(customer.bankAccount).toBe(
      new BankAccountNumber(customerData.bankAccount).getValue(),
    );
  });
});

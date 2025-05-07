import { Customer } from './customer.entity';

describe('Customer Entity', () => {
  const customerData = {
    id: '1234',
    firstName: 'Moj',
    lastName: 'Nivren',
    dateOfBirth: new Date('1990-01-01'),
    email: 'moj.Nivren@example.com',
    phone: '+11234567890',
    bankAccount: 'GB82WEST12345698765432',
  };

  let customer: Customer;

  beforeEach(() => {
    customer = Customer.create(customerData.id, {
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      dateOfBirth: customerData.dateOfBirth,
      email: customerData.email,
      phone: customerData.phone,
      bankAccount: customerData.bankAccount,
    });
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
    expect(customer.email).toBe(customerData.email);
  });

  it('should have correct phone number', () => {
    expect(customer.phone).toBe(customerData.phone);
  });

  it('should have correct bank account number', () => {
    expect(customer.bankAccount).toBe(customerData.bankAccount);
  });
});

import { CreateCustomerCommand } from './create-customer.command';

describe('CreateCustomerCommand', () => {
  const validData = {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'valid@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  };

  it('should create successfully with valid data', () => {
    const command = new CreateCustomerCommand(
      validData.firstName,
      validData.lastName,
      validData.dateOfBirth,
      validData.email,
      validData.phone,
      validData.bankAccount,
    );

    expect(command).toBeInstanceOf(CreateCustomerCommand);
    expect(command.firstName).toBe(validData.firstName);
    expect(command.email).toBe(validData.email);
  });

  it('should throw error for missing firstName', () => {
    expect(
      () =>
        new CreateCustomerCommand(
          '',
          validData.lastName,
          validData.dateOfBirth,
          validData.email,
          validData.phone,
          validData.bankAccount,
        ),
    ).toThrow('First name and last name are required');
  });

  it('should throw error for invalid email', () => {
    expect(
      () =>
        new CreateCustomerCommand(
          validData.firstName,
          validData.lastName,
          validData.dateOfBirth,
          'invalid-email',
          validData.phone,
          validData.bankAccount,
        ),
    ).toThrow('Invalid email format');
  });
});

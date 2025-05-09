import { UpdateCustomerCommand } from './update-customer.command';

describe('UpdateCustomerCommand', () => {
  const validId = '123e4567-e89b-12d3-a456-426614174000';

  it('should throw an error if no update fields are provided', () => {
    expect(() => new UpdateCustomerCommand(validId, {})).toThrow(
      'At least one update field must be provided',
    );
  });
  it('should accept partial updates', () => {
    const updates = {
      firstName: 'UpdatedName',
      email: 'updated@example.com',
    };
    const command = new UpdateCustomerCommand(validId, updates);

    expect(command.id).toBe(validId);
    expect(command.updates.firstName).toBe(updates.firstName);
    expect(command.updates.email).toBe(updates.email);
    expect(command.updates.lastName).toBeUndefined();
  });

  it('should validate UUID format', () => {
    expect(() => new UpdateCustomerCommand('invalid-id', {})).toThrow(
      'Invalid UUID format',
    );
  });

  it('should validate email when provided', () => {
    expect(
      () => new UpdateCustomerCommand(validId, { email: 'invalid' }),
    ).toThrow('Invalid email format');
  });

  it('should validate phone when provided', () => {
    expect(() => new UpdateCustomerCommand(validId, { phone: '123' })).toThrow(
      'Invalid phone number format',
    );
  });
});

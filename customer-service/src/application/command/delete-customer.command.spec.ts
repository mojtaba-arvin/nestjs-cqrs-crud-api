import { DeleteCustomerCommand } from './delete-customer.command';

describe('DeleteCustomerCommand', () => {
  const validId = '123e4567-e89b-12d3-a456-426614174000';

  it('should instantiate successfully with a valid UUID', () => {
    const command = new DeleteCustomerCommand(validId);
    expect(command).toBeInstanceOf(DeleteCustomerCommand);
    expect(command.id).toBe(validId);
  });

  it('should throw error for empty id', () => {
    expect(() => new DeleteCustomerCommand('')).toThrow(
      'Customer ID cannot be empty',
    );
  });

  it('should throw error for invalid UUID format', () => {
    expect(() => new DeleteCustomerCommand('invalid-id')).toThrow(
      'Invalid UUID format',
    );
  });
});

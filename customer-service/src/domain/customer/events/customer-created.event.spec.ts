import { CustomerCreatedEvent } from './customer-created.event'; // Import the event
import { Customer } from '../customer.entity'; // Import the Customer entity

describe('CustomerCreatedEvent', () => {
  it('should create a CustomerCreatedEvent with correct payload', () => {
    // Arrange: Create a mock customer
    const mockCustomer = new Customer('00000000-0000-0000-0000-000000000000', {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: new Date('1990-01-01'),
      email: 'john.doe@example.com',
      phone: '+14155552671',
      bankAccount: 'DE89370400440532013000',
    });

    // Act: Create the event using the mock customer
    const event = new CustomerCreatedEvent(mockCustomer);

    // Assert: Check if the payload is correct
    expect(event.payload.firstName).toBe(mockCustomer.firstName);
    expect(event.payload.lastName).toBe(mockCustomer.lastName);
    expect(event.payload.dateOfBirth).toBe(mockCustomer.dateOfBirth);
    expect(event.payload.email).toBe(mockCustomer.email);
    expect(event.payload.phone).toBe(mockCustomer.phone);
    expect(event.payload.bankAccount).toBe(mockCustomer.bankAccount);
  });
});

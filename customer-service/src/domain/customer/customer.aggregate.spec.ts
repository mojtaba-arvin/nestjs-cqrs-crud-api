import { CustomerAggregate } from './customer.aggregate';
import { CustomerCreatedEvent } from './events/customer-created.event';
import { CustomerUpdatedEvent } from './events/customer-updated.event';
import { CustomerDeletedEvent } from './events/customer-deleted.event';

describe('CustomerAggregate', () => {
  const customerId = '123e4567-e89b-12d3-a456-426614174000';
  const initialData = {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'john@example.com',
    phone: '+14155552671',
    bankAccount: 'GB82WEST12345698765432',
  };
  it('should correctly apply a sequence of events and reflect the updated state', () => {
    // Arrange
    const events = [
      new CustomerCreatedEvent({ id: customerId, ...initialData }),
      new CustomerUpdatedEvent(customerId, { firstName: 'Jonathan' }),
      new CustomerUpdatedEvent(customerId, { email: 'jonathan@example.com' }),
    ];

    // Act
    const aggregate = CustomerAggregate.reconstruct(events);

    // Assert
    expect(aggregate.getCustomer().firstName).toBe('Jonathan');
    expect(aggregate.getCustomer().email).toBe('jonathan@example.com');
    expect(aggregate.isDeleted).toBe(false);
  });

  it('should mark the customer as deleted after CustomerDeletedEvent', () => {
    // Arrange
    const events = [
      new CustomerCreatedEvent({ id: customerId, ...initialData }),
      new CustomerDeletedEvent(customerId),
    ];

    // Act
    const aggregate = CustomerAggregate.reconstruct(events);

    // Assert
    expect(aggregate.isDeleted).toBe(true);
    expect(() => aggregate.getCustomer()).toThrow();
  });

  it('should throw error if first event is not CustomerCreatedEvent', () => {
    // Arrange
    const events = [
      new CustomerUpdatedEvent(customerId, { firstName: 'Jonathan' }),
    ];

    // Act & Assert
    expect(() => CustomerAggregate.reconstruct(events)).toThrow(
      'First event must be CustomerCreatedEvent',
    );
  });

  it('should throw error if events list is empty', () => {
    // Arrange
    const events: any[] = [];

    // Act & Assert
    expect(() => CustomerAggregate.reconstruct(events)).toThrow(
      'Cannot reconstruct aggregate without events',
    );
  });
});

import { CustomerAggregate } from './customer.aggregate';
import { CustomerCreatedEvent } from './events/customer-created.event';
import { CustomerUpdatedEvent } from './events/customer-updated.event';
import { CustomerDeletedEvent } from './events/customer-deleted.event';
import { Customer } from './customer.entity';

describe('CustomerAggregate', () => {
  const initialCustomer = Customer.create('customer@example.com', {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    email: 'customer@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  });

  it('should correctly apply CustomerCreatedEvent and build the customer', () => {
    const createdEvent = new CustomerCreatedEvent(initialCustomer);

    const aggregate = CustomerAggregate.reconstruct([createdEvent]);

    expect(aggregate.customer.firstName).toBe('John');
    expect(aggregate.customer.lastName).toBe('Doe');
    expect(aggregate.customer.email).toBe('customer@example.com');
    expect(aggregate.version).toBe(1);
    expect(aggregate.isDeleted).toBe(false);
  });

  it('should correctly apply a sequence of events and reflect the updated state', () => {
    const createdEvent = new CustomerCreatedEvent(initialCustomer);

    const updatedEvent = new CustomerUpdatedEvent('customer@example.com', {
      firstName: 'Jane',
      phone: '+14155552671',
    });

    const aggregate = CustomerAggregate.reconstruct([
      createdEvent,
      updatedEvent,
    ]);

    expect(aggregate.customer.firstName).toBe('Jane');
    expect(aggregate.customer.lastName).toBe('Doe'); // unchanged
    expect(aggregate.customer.phone).toBe('+14155552671');
    expect(aggregate.version).toBe(2);
  });

  it('should mark the customer as deleted after CustomerDeletedEvent', () => {
    const createdEvent = new CustomerCreatedEvent(initialCustomer);
    const deletedEvent = new CustomerDeletedEvent('customer@example.com');

    const aggregate = CustomerAggregate.reconstruct([
      createdEvent,
      deletedEvent,
    ]);

    expect(aggregate.isDeleted).toBe(true);
    expect(() => aggregate.customer).toThrow('Customer not available');
    expect(aggregate.version).toBe(2);
  });

  it('should throw error if first event is not CustomerCreatedEvent', () => {
    const updatedEvent = new CustomerUpdatedEvent('customer@example.com', {
      firstName: 'Jane',
    });

    expect(() => CustomerAggregate.reconstruct([updatedEvent])).toThrow(
      'First event must be CustomerCreatedEvent',
    );
  });

  it('should throw error if events list is empty', () => {
    expect(() => CustomerAggregate.reconstruct([])).toThrow(
      'Cannot reconstruct aggregate without events',
    );
  });
});

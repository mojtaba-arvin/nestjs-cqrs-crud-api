import { CustomerUpdatedEvent } from './customer-updated.event';

describe('CustomerUpdatedEvent', () => {
  it('should create a CustomerUpdatedEvent with only changed fields', () => {
    const customerId = '1';
    const changes = {
      email: 'new.email@example.com',
      phone: '+19876543210',
    };

    const event = new CustomerUpdatedEvent(customerId, changes);

    expect(event.customerId).toBe(customerId);
    expect(event.updatedFields).toEqual({
      email: 'new.email@example.com',
      phone: '+19876543210',
    });
  });

  it('should handle empty changes', () => {
    const customerId = '2';
    const changes = {};

    const event = new CustomerUpdatedEvent(customerId, changes);

    expect(event.customerId).toBe(customerId);
    expect(event.updatedFields).toEqual({});
  });
});

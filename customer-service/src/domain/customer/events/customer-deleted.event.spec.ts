import { CustomerDeletedEvent } from './customer-deleted.event';

describe('CustomerDeletedEvent', () => {
  it('should create a CustomerDeletedEvent with the correct customerId', () => {
    const customerId = '123';

    const event = new CustomerDeletedEvent(customerId);

    expect(event.customerId).toBe(customerId);
  });
});

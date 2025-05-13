import { IEvent } from '@nestjs/cqrs';
import { CustomerAggregate } from './customer.aggregate';

export interface CustomerRepository {
  /**
   * Generates a new unique customer ID
   */
  nextId(): Promise<string>;
  /**
   * Persists domain events related to a specific customer.
   * This is essential for event sourcing.
   */
  saveEvents(customerId: string, events: IEvent[]): Promise<void>;

  /**
   * Retrieves the customer aggregate by replaying its events.
   */
  findById(customerId: string): Promise<CustomerAggregate | null>;

  /**
   * Retrieves all customer aggregates (optional in most event-sourced systems).
   */
  findAll(options?: {
    limit?: number;
    offset?: number;
  }): Promise<CustomerAggregate[]>;

  /**
   * Looks up a customer by email (reconstructed from event stream).
   */
  findByEmail(email: string): Promise<CustomerAggregate | null>;

  /**
   * Saves a customer aggregate, which may include creating or updating a customer.
   * This operation persists the customer state.
   */
  save(customerAggregate: CustomerAggregate): Promise<void>;

  /**
   * Deletes a customer aggregate by its ID.
   * This operation removes the customer from the storage.
   */
  delete(id: string): Promise<void>;

  count(): Promise<number>;
}

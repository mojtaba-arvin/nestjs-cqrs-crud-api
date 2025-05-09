import { Customer } from './customer.entity';

export interface CustomerRepository {
  /**
   * Generates a new unique customer ID
   */
  nextId(): Promise<string>;
  /**
   * Persists domain events related to a specific customer.
   * This is essential for event sourcing.
   */
  saveEvents(customerId: string, events: any[]): Promise<void>;

  /**
   * Retrieves the customer aggregate by replaying its events.
   */
  findById(customerId: string): Promise<Customer | null>;

  /**
   * Retrieves all customer aggregates (optional in most event-sourced systems).
   */
  findAll(): Promise<Customer[]>;

  /**
   * Looks up a customer by email (reconstructed from event stream).
   */
  findByEmail(email: string): Promise<Customer | null>;
}

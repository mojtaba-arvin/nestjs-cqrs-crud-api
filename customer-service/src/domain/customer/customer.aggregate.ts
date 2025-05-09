import { Customer } from './customer.entity';
import { CustomerCreatedEvent } from './events/customer-created.event';
import { CustomerUpdatedEvent } from './events/customer-updated.event';
import { CustomerDeletedEvent } from './events/customer-deleted.event';
import { IEvent } from '@nestjs/cqrs';

export class CustomerAggregate {
  private _customer: Customer | null = null;
  private _version: number = 0;
  private _isDeleted: boolean = false;
  private _uncommittedEvents: IEvent[] = [];

  constructor(private readonly id?: string) {}

  get customer(): Customer {
    if (!this._customer || this._isDeleted) {
      throw new Error('Customer not available');
    }
    return this._customer;
  }

  get version(): number {
    return this._version;
  }

  get isDeleted(): boolean {
    return this._isDeleted;
  }

  get uncommittedEvents(): IEvent[] {
    return this._uncommittedEvents;
  }

  /**
   * Applies a single event to the aggregate
   */
  private applyEvent(event: IEvent): void {
    if (event instanceof CustomerCreatedEvent) {
      this.applyCustomerCreated(event);
    } else if (event instanceof CustomerUpdatedEvent) {
      this.applyCustomerUpdated(event);
    } else if (event instanceof CustomerDeletedEvent) {
      this.applyCustomerDeleted();
    }
    this._version++;
  }

  /**
   * Reconstructs the aggregate state by replaying all events
   */
  public static reconstruct(events: IEvent[]): CustomerAggregate {
    if (!events || events.length === 0) {
      throw new Error('Cannot reconstruct aggregate without events');
    }

    const firstEvent = events[0];
    if (!(firstEvent instanceof CustomerCreatedEvent)) {
      throw new Error('First event must be CustomerCreatedEvent');
    }

    const aggregate = new CustomerAggregate(firstEvent.payload.id);
    events.forEach((event) => aggregate.applyEvent(event));
    return aggregate;
  }

  /**
   * Applies CustomerCreatedEvent to the aggregate
   */
  private applyCustomerCreated(event: CustomerCreatedEvent): void {
    if (this._customer) {
      throw new Error('Customer already created');
    }

    this._customer = Customer.create(
      event.payload.id, // Use the id from event
      {
        firstName: event.payload.firstName,
        lastName: event.payload.lastName,
        dateOfBirth: event.payload.dateOfBirth,
        email: event.payload.email,
        phone: event.payload.phone,
        bankAccount: event.payload.bankAccount,
      },
    );
  }

  /**
   * Applies CustomerUpdatedEvent to the aggregate
   */
  private applyCustomerUpdated(event: CustomerUpdatedEvent): void {
    if (!this._customer || this._isDeleted) {
      throw new Error('Cannot update a non-existent or deleted customer');
    }

    const updatedProps = {
      firstName: event.updatedFields.firstName ?? this._customer.firstName,
      lastName: event.updatedFields.lastName ?? this._customer.lastName,
      dateOfBirth:
        event.updatedFields.dateOfBirth ?? this._customer.dateOfBirth,
      email: event.updatedFields.email ?? this._customer.email,
      phone: event.updatedFields.phone ?? this._customer.phone,
      bankAccount:
        event.updatedFields.bankAccount ?? this._customer.bankAccount,
    };

    this._customer = Customer.create(this._customer.id, updatedProps);
  }

  /**
   * Applies CustomerDeletedEvent to the aggregate
   */
  private applyCustomerDeleted(): void {
    if (this._isDeleted) {
      throw new Error('Customer already deleted');
    }
    if (!this._customer) {
      throw new Error('Cannot delete a non-existent customer');
    }
    this._isDeleted = true;
  }

  /**
   * Marks the customer for deletion and generates deletion event
   */
  public delete(): void {
    if (this._isDeleted) {
      throw new Error('Customer already deleted');
    }
    if (!this._customer) {
      throw new Error('Cannot delete a non-existent customer');
    }
    this.apply(new CustomerDeletedEvent(this._customer.id));
  }

  /**
   * Applies an event immediately and adds it to uncommitted events
   */
  public apply(event: IEvent): void {
    this.applyEvent(event);
    this._uncommittedEvents.push(event);
  }

  /**
   * Commits all uncommitted events
   */
  public commit(): void {
    this._uncommittedEvents = [];
  }

  /**
   * Creates a new CustomerCreatedEvent from the current state
   */
  public createCustomerCreatedEvent(): CustomerCreatedEvent {
    if (!this._customer) {
      throw new Error('Customer not initialized');
    }
    return new CustomerCreatedEvent(this._customer);
  }

  /**
   * Creates a new CustomerUpdatedEvent from the changes
   */
  public createCustomerUpdatedEvent(
    changes: Partial<Customer>,
  ): CustomerUpdatedEvent {
    if (!this._customer || this._isDeleted) {
      throw new Error('Customer not available for updates');
    }
    return new CustomerUpdatedEvent(this._customer.id, changes);
  }

  /**
   * Creates a new CustomerDeletedEvent
   */
  public createCustomerDeletedEvent(): CustomerDeletedEvent {
    if (!this._customer || this._isDeleted) {
      throw new Error('Customer not available for deletion');
    }
    return new CustomerDeletedEvent(this._customer.id);
  }
}

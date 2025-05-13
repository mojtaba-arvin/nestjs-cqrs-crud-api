import { IEvent, AggregateRoot } from '@nestjs/cqrs';
import { Customer, CustomerInterface } from './customer.entity';
import { CustomerCreatedEvent } from './events/customer-created.event';
import { CustomerUpdatedEvent } from './events/customer-updated.event';
import { CustomerDeletedEvent } from './events/customer-deleted.event';
import { AppLogger } from '../../common/logger/logger.service';
import { IAppLogger } from '../../common/logger/logger.interface';
import { stringifySanitizeCustomerData } from '../../common/utils/sanitizer.util';
import { ConfigService } from '@nestjs/config';

type CustomerUpdatePayload = Partial<{
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  email: string;
  phone: string;
  bankAccount: string;
}>;

export class CustomerAggregate extends AggregateRoot {
  private _customer: Customer | null = null;
  private _version: number = 0;
  private _isDeleted: boolean = false;
  private readonly logger: IAppLogger;
  private readonly id: string;
  private uncommittedEvents: IEvent[] = [];

  constructor(options: {
    id: string;
    customerData?: {
      firstName: string;
      lastName: string;
      dateOfBirth: Date;
      email: string;
      phone: string;
      bankAccount: string;
    };
    rehydration?: boolean;
    logger?: IAppLogger;
  }) {
    super();
    this.id = options.id;
    this.uncommittedEvents = [];

    // Initialize logger - use provided logger or create new one
    this.logger = options.logger || new AppLogger(new ConfigService());
    this.logger.setContext('CustomerAggregate');

    if (!options.rehydration && options.customerData) {
      this.createCustomer(options.customerData);
    }

    this.logger.debug(`CustomerAggregate initialized for ID: ${this.id}`);
  }
  private createCustomer(customerData: {
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    email: string;
    phone: string;
    bankAccount: string;
  }): void {
    try {
      this._customer = new Customer(this.id, customerData);
      this._isDeleted = false;
      this.apply(new CustomerCreatedEvent({ id: this.id, ...customerData }));
      this.logger.log(`Customer created successfully - ID: ${this.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create customer: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  public getUncommittedEvents(): IEvent[] {
    const count = this.uncommittedEvents.length;
    this.logger.verbose(
      `Retrieving ${count} uncommitted events for customer ${this.id}`,
    );
    return [...this.uncommittedEvents];
  }

  public clearUncommittedEvents(): void {
    const count = this.uncommittedEvents.length;
    this.uncommittedEvents = [];
    this.logger.debug(
      `Cleared ${count} uncommitted events for customer ${this.id}`,
    );
  }

  /**
   * Custom apply method that adds events to uncommittedEvents
   */
  public apply(event: IEvent): void {
    this.logger.verbose(
      `Applying event ${event.constructor.name} to customer ${this.id}`,
    );

    this.applyEvent(event);

    if (!this.uncommittedEvents) {
      this.uncommittedEvents = [];
      this.logger.warn(
        `Uncommitted events array was null for customer ${this.id}, initialized new array`,
      );
    }
    this.uncommittedEvents.push(event);

    this.logger.debug(
      `Event ${event.constructor.name} added to uncommitted events. Total uncommitted: ${this.uncommittedEvents.length}`,
    );
  }

  public getCustomer(): Customer {
    this.logger.debug(
      `Retrieving customer state - ID: ${this.id}, Version: ${this._version}`,
    );

    if (!this._customer || this._isDeleted) {
      this.logger.error(`Customer not available or deleted - ID: ${this.id}`);
      throw new Error(
        `Customer with ID ${this.id} not available or has been deleted.`,
      );
    }

    return this._customer;
  }

  static fromCustomer(
    customerData: CustomerInterface,
    logger?: IAppLogger,
  ): CustomerAggregate {
    const customer = new Customer(customerData.id, {
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      dateOfBirth: customerData.dateOfBirth,
      email: customerData.email,
      phone: customerData.phone,
      bankAccount: customerData.bankAccount,
    });

    const aggregate = new CustomerAggregate({
      id: customerData.id,
      rehydration: true,
      logger,
    });
    aggregate._customer = customer;

    aggregate.logger.log(
      `Customer reconstructed from existing data - ID: ${customerData.id}`,
    );

    return aggregate;
  }

  get version(): number {
    this.logger.verbose(`Accessing version number: ${this._version}`);
    return this._version;
  }

  get isDeleted(): boolean {
    this.logger.verbose(`Checking deletion status: ${this._isDeleted}`);
    return this._isDeleted;
  }

  /**
   * Applies a single event to the aggregate
   */
  private applyEvent(event: IEvent): void {
    this.logger.debug(`Applying event: ${event.constructor.name}`);

    if (event instanceof CustomerCreatedEvent) {
      this.applyCustomerCreated(event);
    } else if (event instanceof CustomerUpdatedEvent) {
      this.applyCustomerUpdated(event);
    } else if (event instanceof CustomerDeletedEvent) {
      this.applyCustomerDeleted();
    }

    this._version++;
    this.logger.debug(
      `Event applied. New version: ${this._version}, Type: ${event.constructor.name}`,
    );
  }

  /**
   * Reconstructs the aggregate state by replaying all events
   */
  public static reconstruct(
    events: IEvent[],
    logger?: IAppLogger,
  ): CustomerAggregate {
    if (!events || events.length === 0) {
      const errorLogger = logger || new AppLogger(new ConfigService());
      errorLogger.error('Cannot reconstruct aggregate without events');
      throw new Error('Cannot reconstruct aggregate without events');
    }

    const firstEvent = events[0];
    if (!(firstEvent instanceof CustomerCreatedEvent)) {
      const errorLogger = logger || new AppLogger(new ConfigService());
      errorLogger.error('First event must be CustomerCreatedEvent');
      throw new Error('First event must be CustomerCreatedEvent');
    }

    const aggregate = new CustomerAggregate({
      id: firstEvent.payload.id,
      rehydration: true,
      logger,
    });

    aggregate.logger.log(
      `Reconstructing aggregate from ${events.length} events - ID: ${firstEvent.payload.id}`,
    );

    for (const event of events) {
      aggregate.applyEvent(event);
    }

    return aggregate;
  }

  /**
   * Applies CustomerCreatedEvent to the aggregate
   */
  private applyCustomerCreated(event: CustomerCreatedEvent): void {
    this.logger.log(`Creating customer - ID: ${event.payload.id}`);

    this._customer = new Customer(event.payload.id, {
      firstName: event.payload.firstName,
      lastName: event.payload.lastName,
      dateOfBirth: event.payload.dateOfBirth,
      email: event.payload.email,
      phone: event.payload.phone,
      bankAccount: event.payload.bankAccount,
    });

    this._isDeleted = false;

    this.logger.debug(
      `Customer created - ID: ${event.payload.id}, Data: ${stringifySanitizeCustomerData(
        event.payload,
      )}`,
    );
  }

  /**
   * Applies CustomerUpdatedEvent to the aggregate
   */
  private applyCustomerUpdated(event: CustomerUpdatedEvent): void {
    if (!this._customer || this._isDeleted) {
      this.logger.error(
        `Cannot update non-existent/deleted customer - ID: ${event.customerId}`,
      );
      throw new Error('Cannot update a non-existent or deleted customer');
    }

    try {
      this._customer.update(event.updatedFields);
      this.logger.log(
        `Customer updated - ID: ${event.customerId}, Changes: ${JSON.stringify(
          event.updatedFields,
        )}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to update customer - ID: ${event.customerId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Applies CustomerDeletedEvent to the aggregate
   */
  private applyCustomerDeleted(): void {
    if (!this._customer) {
      this.logger.error('Attempted to delete non-initialized customer');
      throw new Error('Customer not initialized');
    }

    this._isDeleted = true;
    this.logger.log(`Customer marked for deletion - ID: ${this._customer.id}`);
  }

  /**
   * Marks the customer for deletion and generates deletion event
   */
  public delete(): void {
    if (this._isDeleted) {
      this.logger.warn(`Customer already deleted - ID: ${this.id}`);
      throw new Error('Customer already deleted');
    }

    if (!this._customer) {
      this.logger.error(`Customer not initialized - ID: ${this.id}`);
      throw new Error('Customer not initialized');
    }

    this.apply(new CustomerDeletedEvent(this._customer.id));
    this.logger.log(`Customer deletion processed - ID: ${this._customer.id}`);
  }

  public update(changes: CustomerUpdatePayload): void {
    if (!this._customer || this._isDeleted) {
      this.logger.error(`Customer not available for updates - ID: ${this.id}`);
      throw new Error('Customer not available for updates');
    }

    this.logger.debug(
      `Requesting update for customer ${this.id} with changes: ${JSON.stringify(
        changes,
      )}`,
    );

    this.apply(new CustomerUpdatedEvent(this._customer.id, changes));
  }

  public create(customerData: ConstructorParameters<typeof Customer>[1]): void {
    this.logger.debug(`Creating new customer with ID: ${this.id}`);

    if (this._customer) {
      this.logger.error(`Customer already exists - ID: ${this.id}`);
      throw new Error('Customer already exists');
    }

    this.apply(
      new CustomerCreatedEvent({
        id: this.id,
        ...customerData,
      }),
    );

    this.logger.log(`Customer creation processed - ID: ${this.id}`);
  }

  /**
   * Commits all uncommitted events
   */
  public commit(): void {
    super.commit();
    this.logger.debug(
      `Events committed for customer ${this.id}. Uncommitted events cleared.`,
    );
  }
}

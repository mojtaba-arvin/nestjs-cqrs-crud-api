import { IEvent } from '@nestjs/cqrs';
import { CustomerAggregate } from '../../src/domain/customer/customer.aggregate';
import { CustomerRepository } from '../../src/domain/customer/customer.repository';

export class CustomerRepositoryMock implements CustomerRepository {
  private customers: Map<string, CustomerAggregate> = new Map();

  async nextId(): Promise<string> {
    return 'mock-customer-id-' + Math.random().toString(36).substring(2, 9);
  }

  async saveEvents(customerId: string, events: IEvent[]): Promise<void> {
    console.log(
      `Mock: Saving ${events.length} events for customer ${customerId}`,
    );
  }

  async findById(customerId: string): Promise<CustomerAggregate | null> {
    const customer = this.customers.get(customerId);
    if (customer) {
      return CustomerAggregate.fromCustomer({
        id: customerId,
        ...this.getCustomerData(customer),
      });
    }
    return null;
  }

  async findAll(options?: {
    limit?: number;
    offset?: number;
  }): Promise<CustomerAggregate[]> {
    const all = Array.from(this.customers.values()).map((c) =>
      CustomerAggregate.fromCustomer({
        id: this.getCustomerId(c),
        ...this.getCustomerData(c),
      }),
    );

    return options
      ? all.slice(
          options.offset || 0,
          (options.offset || 0) + (options.limit || all.length),
        )
      : all;
  }

  async findByEmail(email: string): Promise<CustomerAggregate | null> {
    for (const [_, aggregate] of this.customers) {
      const data = this.getCustomerData(aggregate);
      if (data.email === email) {
        return CustomerAggregate.fromCustomer({
          id: this.getCustomerId(aggregate),
          ...data,
        });
      }
    }
    return null;
  }

  async save(customerAggregate: CustomerAggregate): Promise<void> {
    const id = this.getCustomerId(customerAggregate);
    this.customers.set(id, customerAggregate);
  }

  async delete(id: string): Promise<void> {
    this.customers.delete(id);
  }

  async count(): Promise<number> {
    return this.customers.size;
  }

  private getCustomerId(aggregate: CustomerAggregate): string {
    return (aggregate as any).getCustomer().id;
  }

  private getCustomerData(aggregate: CustomerAggregate): {
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    email: string;
    phone: string;
    bankAccount: string;
  } {
    const customer = (aggregate as any).getCustomer();
    return {
      firstName: customer.firstName,
      lastName: customer.lastName,
      dateOfBirth: customer.dateOfBirth,
      email: customer.email,
      phone: customer.phone,
      bankAccount: customer.bankAccount,
    };
  }
}

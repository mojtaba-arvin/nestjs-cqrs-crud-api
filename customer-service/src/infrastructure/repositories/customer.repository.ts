import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IEvent } from '@nestjs/cqrs';
import { PrismaService } from '../prisma/prisma.service';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { CustomerUpdatedEvent } from '../../domain/customer/events/customer-updated.event';
import { CustomerDeletedEvent } from '../../domain/customer/events/customer-deleted.event';
import { Customer } from '../../domain/customer/customer.entity';
import { v4 as uuidv4 } from 'uuid';
import { AppLogger } from '../../common/logger/logger.service';
import { stringifySanitizeCustomerData } from '../../common/utils/sanitizer.util';

@Injectable()
export class CustomerPrismaRepository implements CustomerRepository {
  private readonly logger: AppLogger;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(AppLogger) private readonly injectedLogger?: AppLogger,
  ) {
    this.logger = injectedLogger || new AppLogger();
    this.logger.setContext('CustomerPrismaRepository');
  }

  async nextId(): Promise<string> {
    const newId = uuidv4();
    this.logger.debug(`Generated new customer ID: ${newId}`);
    return newId;
  }

  async saveEvents(customerId: string, events: IEvent[]): Promise<void> {
    this.logger.verbose(
      `Saving ${events?.length || 0} events for customer ${customerId}`,
    );

    if (!events || events.length === 0) {
      this.logger.warn('No events to save');
      return;
    }

    try {
      // Verify customer exists first
      const customerExists = await this.prisma.customer.findUnique({
        where: { id: customerId },
        select: { id: true },
      });

      if (!customerExists) {
        this.logger.error(`Customer with ID ${customerId} does not exist`);
        throw new Error(`Customer with ID ${customerId} does not exist`);
      }

      await this.prisma.$transaction(async (tx) => {
        // Get current version
        const lastEvent = await tx.event.findFirst({
          where: { customerId: customerId },
          orderBy: { version: 'desc' },
          select: { version: true },
        });

        let version = lastEvent?.version ?? 0;
        this.logger.debug(
          `Current version for customer ${customerId}: ${version}`,
        );

        // Save all events in sequence
        for (const event of events) {
          version++;
          const eventType = event.constructor.name;

          const eventData = {
            customerId,
            type: eventType,
            payload: JSON.stringify(event),
            version,
            timestamp: new Date(),
          };

          await tx.event.create({ data: eventData });
          this.logger.log(
            `Saved event ${eventType} version ${version} for customer ${customerId}`,
          );

          // Handle specific event types
          if (event instanceof CustomerDeletedEvent) {
            await tx.customer.update({
              where: { id: customerId },
              data: { isDeleted: true },
            });
            this.logger.log(
              `Customer ${customerId} marked as deleted in database`,
            );
          } else if (event instanceof CustomerUpdatedEvent) {
            await tx.customer.update({
              where: { id: customerId },
              data: event.updatedFields,
            });
            this.logger.debug(`Main customer record updated for ${customerId}`);
          }
        }
      });

      this.logger.log(
        `Successfully saved ${events.length} events for customer ${customerId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to save events for customer ${customerId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findById(id: string): Promise<CustomerAggregate | null> {
    this.logger.debug(`Looking up customer by ID: ${id}`);

    try {
      const customer = await this.prisma.customer.findUnique({
        where: { id, isDeleted: false },
      });

      if (!customer) {
        this.logger.verbose(`Customer not found with ID: ${id}`);
        return null;
      }

      const aggregate = this.toDomain(customer);
      this.logger.debug(`Successfully found customer with ID: ${id}`);
      return aggregate;
    } catch (error) {
      this.logger.error(
        `Error finding customer by ID ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByEmail(email: string): Promise<CustomerAggregate | null> {
    this.logger.debug(`Looking up customer by email: ${email}`);

    try {
      const customer = await this.prisma.customer.findFirst({
        where: { email, isDeleted: false },
      });

      if (!customer) {
        this.logger.verbose(`Customer not found with email: ${email}`);
        return null;
      }

      const aggregate = this.toDomain(customer);
      this.logger.debug(`Successfully found customer with email: ${email}`);
      return aggregate;
    } catch (error) {
      this.logger.error(
        `Error finding customer by email ${email}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findAll(options?: {
    limit?: number;
    offset?: number;
  }): Promise<CustomerAggregate[]> {
    this.logger.debug(
      `Fetching all customers with options: ${JSON.stringify(options)}`,
    );

    try {
      const customers = await this.prisma.customer.findMany({
        where: { isDeleted: false },
        skip: options?.offset,
        take: options?.limit,
      });

      const aggregates = customers
        .map((c) => this.toDomain(c))
        .filter(Boolean) as CustomerAggregate[];

      this.logger.log(`Found ${aggregates.length} customers`);
      return aggregates;
    } catch (error) {
      this.logger.error(
        `Error fetching all customers: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async count(): Promise<number> {
    this.logger.debug('Counting active customers');

    try {
      const count = await this.prisma.customer.count({
        where: { isDeleted: false },
      });

      this.logger.debug(`Total active customers: ${count}`);
      return count;
    } catch (error) {
      this.logger.error(
        `Error counting customers: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async save(customerAggregate: CustomerAggregate): Promise<void> {
    const customerId = customerAggregate.getCustomer().id;
    this.logger.debug(`Saving customer with ID: ${customerId}`);

    try {
      const data = this.toPersistence(customerAggregate);
      this.logger.verbose(
        `Customer data to save: ${stringifySanitizeCustomerData(data)}`,
      );

      const result = await this.prisma.customer.upsert({
        where: { id: data.id },
        create: data,
        update: data,
      });

      this.logger.log(`Customer with ID ${data.id} saved successfully`);
      this.logger.debug(
        `Update result: ${stringifySanitizeCustomerData(result)}`,
      );
    } catch (error) {
      if (error.code === 'P2002') {
        this.logger.warn(
          `Conflict saving customer ${customerId}: Email already exists`,
        );
        throw new ConflictException('Email already exists');
      }

      this.logger.error(
        `Failed to save customer ${customerId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    this.logger.debug(`Attempting to delete customer with ID: ${id}`);

    try {
      const existing = await this.prisma.customer.findUnique({ where: { id } });
      if (!existing) {
        this.logger.warn(`Customer not found for deletion: ${id}`);
        throw new NotFoundException(`Customer not found`);
      }

      await this.prisma.customer.update({
        where: { id },
        data: { isDeleted: true },
      });

      this.logger.log(`Customer with ID ${id} marked as deleted`);
    } catch (error) {
      this.logger.error(
        `Error deleting customer ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private toDomain(raw: any): CustomerAggregate | null {
    try {
      if (raw.isDeleted) {
        this.logger.verbose(`Customer ${raw.id} is deleted, returning null`);
        return null;
      }

      const domainData = {
        id: raw.id,
        firstName: raw.firstName,
        lastName: raw.lastName,
        dateOfBirth: raw.dateOfBirth,
        email: raw.email,
        phone: raw.phone,
        bankAccount: raw.bankAccount,
      };

      this.logger.verbose(
        `Converting to domain: ${stringifySanitizeCustomerData(domainData)}`,
      );
      return CustomerAggregate.fromCustomer(
        Customer.fromInterface(domainData),
        this.logger,
      );
    } catch (error) {
      this.logger.error(
        `Error converting customer ${raw?.id} to domain: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private toPersistence(customerAggregate: CustomerAggregate): any {
    const customer = customerAggregate.getCustomer();
    return {
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      dateOfBirth: customer.dateOfBirth,
      email: customer.email,
      phone: customer.phone,
      bankAccount: customer.bankAccount,
      isDeleted: false,
    };
  }
}

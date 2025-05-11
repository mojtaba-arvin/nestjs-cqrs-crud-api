import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IEvent } from '@nestjs/cqrs';
import { PrismaService } from '../prisma/prisma.service';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CustomerPrismaRepository implements CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async nextId(): Promise<string> {
    return uuidv4(); // Generates RFC4122 UUID
  }

  async saveEvents(customerId: string, events: IEvent[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Get current version
      const lastEvent = await tx.event.findFirst({
        where: { customerId: customerId },
        orderBy: { version: 'desc' },
        select: { version: true },
      });

      let version = lastEvent?.version ?? 0;

      // Save all events in sequence
      for (const event of events) {
        version++;
        await tx.event.create({
          data: {
            customerId: customerId,
            type: event.constructor.name,
            payload: JSON.stringify(event),
            version,
            timestamp: new Date(),
          },
        });

        // Update customer snapshot if this is a creation event
        if (event.constructor.name === 'CustomerCreatedEvent') {
          const {
            firstName,
            lastName,
            dateOfBirth,
            email,
            phone,
            bankAccount,
          } = (event as any).payload;
          await tx.customer.upsert({
            where: { id: customerId },
            create: {
              id: customerId,
              firstName,
              lastName,
              dateOfBirth: new Date(dateOfBirth),
              email,
              phone,
              bankAccount,
              isDeleted: false,
            },
            update: {
              firstName,
              lastName,
              dateOfBirth: new Date(dateOfBirth),
              email,
              phone,
              bankAccount,
            },
          });
        }
      }
    });
  }

  async findById(id: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { id, isDeleted: false },
    });

    if (!customer) {
      // console.log('Customer not found');
      return null;
    }

    return this.toDomain(customer);
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { email, isDeleted: false },
    });

    return customer ? this.toDomain(customer) : null;
  }

  async findAll(): Promise<Customer[]> {
    const customers = await this.prisma.customer.findMany({
      where: { isDeleted: false },
    });

    return customers
      .map(this.toDomain)
      .filter((customer): customer is Customer => customer !== null);
  }

  async save(customer: Customer): Promise<void> {
    const data = this.toPersistence(customer);

    try {
      await this.prisma.customer.upsert({
        where: { id: customer.id },
        create: data,
        update: data,
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    const existing = await this.prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Customer with id=${id} not found`);
    }
    await this.prisma.customer.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  private toDomain(raw: any): Customer | null {
    if (raw.isDeleted) {
      return null;
    }
    return Customer.create(raw.id, {
      firstName: raw.firstName,
      lastName: raw.lastName,
      dateOfBirth: raw.dateOfBirth,
      email: raw.email,
      phone: raw.phone,
      bankAccount: raw.bankAccount,
    });
  }

  private toPersistence(customer: Customer): any {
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

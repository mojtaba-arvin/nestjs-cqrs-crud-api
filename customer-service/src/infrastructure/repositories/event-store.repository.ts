import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IEvent } from '@nestjs/cqrs';

@Injectable()
export class EventStoreRepository {
  constructor(private readonly prisma: PrismaService) {}

  async saveEvents(
    customerId: string,
    events: IEvent[],
    expectedVersion: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const lastEvent = await tx.event.findFirst({
        where: { customerId },
        orderBy: { version: 'desc' },
      });

      if (lastEvent && lastEvent.version !== expectedVersion) {
        throw new Error('Concurrency conflict');
      }

      let version = expectedVersion;
      for (const event of events) {
        version++;
        await tx.event.create({
          data: {
            customerId,
            type: event.constructor.name,
            payload: JSON.stringify(event),
            version,
          },
        });
      }
    });
  }

  async getEvents(customerId: string): Promise<IEvent[]> {
    console.log('Prisma instance:', this.prisma);
    console.log('Event model:', this.prisma.event);

    const events = await this.prisma.event.findMany({
      where: { customerId },
      orderBy: { version: 'asc' },
    });

    return events.map((event) => {
      const eventTypeToFileMap: Record<string, string> = {
        CustomerCreatedEvent:
          '../../domain/customer/events/customer-created.event',
        CustomerUpdatedEvent:
          '../../domain/customer/events/customer-updated.event',
        CustomerDeletedEvent:
          '../../domain/customer/events/customer-deleted.event',
      };

      const eventClass = require(eventTypeToFileMap[event.type])[event.type];
      if (!event.payload || typeof event.payload !== 'string') {
        throw new Error('Invalid event payload');
      }
      return Object.assign(new eventClass(), JSON.parse(event.payload));
    });
  }
}

import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IEvent } from '@nestjs/cqrs';
import { IAppLogger } from '../../common/logger/logger.interface';

@Injectable()
export class EventStoreRepository {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('EventStoreRepository');
  }

  async saveEvents(
    customerId: string,
    events: IEvent[],
    expectedVersion: number,
  ): Promise<void> {
    this.logger.debug(
      `Saving ${events.length} events for customer ${customerId} at version ${expectedVersion}`,
    );

    try {
      await this.prisma.$transaction(async (tx) => {
        const lastEvent = await tx.event.findFirst({
          where: { customerId },
          orderBy: { version: 'desc' },
        });

        if (lastEvent && lastEvent.version !== expectedVersion) {
          this.logger.warn(
            `Concurrency conflict for customer ${customerId}. Expected version: ${expectedVersion}, found: ${lastEvent.version}`,
          );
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
          this.logger.verbose(
            `Saved event ${event.constructor.name} version ${version}`,
          );
        }

        this.logger.log(
          `Successfully saved ${events.length} events for customer ${customerId}`,
        );
      });
    } catch (error) {
      this.logger.error(
        `Failed to save events for customer ${customerId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async getEvents(customerId: string): Promise<IEvent[]> {
    this.logger.debug(`Fetching events for customer ${customerId}`);

    try {
      const events = await this.prisma.event.findMany({
        where: { customerId },
        orderBy: { version: 'asc' },
      });

      this.logger.verbose(
        `Found ${events.length} events for customer ${customerId}`,
      );

      return events.map((event) => {
        const eventTypeToFileMap: Record<string, string> = {
          CustomerCreatedEvent:
            '../../domain/customer/events/customer-created.event',
          CustomerUpdatedEvent:
            '../../domain/customer/events/customer-updated.event',
          CustomerDeletedEvent:
            '../../domain/customer/events/customer-deleted.event',
        };

        try {
          const eventClass = require(eventTypeToFileMap[event.type])[
            event.type
          ];
          if (!event.payload || typeof event.payload !== 'string') {
            throw new Error('Invalid event payload');
          }
          return Object.assign(new eventClass(), JSON.parse(event.payload));
        } catch (error) {
          this.logger.error(
            `Failed to reconstruct event ${event.type}: ${error.message}`,
            error.stack,
          );
          throw error;
        }
      });
    } catch (error) {
      this.logger.error(
        `Failed to fetch events for customer ${customerId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}

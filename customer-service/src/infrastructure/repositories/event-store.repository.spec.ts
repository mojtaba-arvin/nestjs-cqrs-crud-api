import { Test } from '@nestjs/testing';
import { EventStoreRepository } from './event-store.repository';
import { PrismaService } from '../prisma/prisma.service';
import { mockLogger } from '../../../test/mocks/logger.mock';

describe('EventStoreRepository', () => {
  let repository: EventStoreRepository;
  let prisma: jest.Mocked<PrismaService>;

  // Mock event classes
  class TestEvent {
    constructor(public readonly data: any) {}
  }

  beforeEach(async () => {
    jest.mock('../../domain/customer/events/customer-created.event', () => ({
      CustomerCreatedEvent: TestEvent,
    }));

    const prismaMock = {
      $transaction: jest.fn(async (fn) =>
        fn({
          event: {
            findFirst: jest.fn(),
            create: jest.fn(),
          },
        }),
      ),
      event: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: '1',
            type: 'CustomerCreatedEvent',
            payload: JSON.stringify({ data: 'test' }),
            version: 1,
            customerId: '6e069fef-f44d-4bd7-8e48-784f860e751e',
            timestamp: new Date(),
          },
        ]),
      },
    };

    const module = await Test.createTestingModule({
      providers: [
        EventStoreRepository,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: 'ILogger',
          useValue: mockLogger,
        },
      ],
    }).compile();

    repository = module.get<EventStoreRepository>(EventStoreRepository);
    prisma = module.get<PrismaService>(
      PrismaService,
    ) as jest.Mocked<PrismaService>;
  });

  describe('getEvents', () => {
    it('should map events to domain event classes', async () => {
      const events = await repository.getEvents(
        '6e069fef-f44d-4bd7-8e48-784f860e751e',
      );

      expect(events[0]).toBeInstanceOf(TestEvent);
      expect((events[0] as TestEvent).data).toEqual('test');
    });
  });
});

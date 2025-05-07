import { IEvent } from '@nestjs/cqrs';

export class CustomerDeletedEvent implements IEvent {
  constructor(public readonly customerId: string) {}
}

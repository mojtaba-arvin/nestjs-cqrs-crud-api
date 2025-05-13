import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { DeleteCustomerCommand } from '../command/delete-customer.command';
import { IAppLogger } from '../../common/logger/logger.interface';

@CommandHandler(DeleteCustomerCommand)
export class DeleteCustomerHandler
  implements ICommandHandler<DeleteCustomerCommand>
{
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
    private readonly publisher: EventPublisher,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('DeleteCustomerHandler');
  }

  async execute(command: DeleteCustomerCommand): Promise<void> {
    const { id } = command;
    try {
      this.logger.debug(`Initiating deletion for customer ${id}`);

      // Load existing customer
      const customerAggregate = await this.repository.findById(id);
      if (!customerAggregate) {
        this.logger.warn(`Customer not found for deletion: ${id}`);
        throw new NotFoundException(`Customer not found`);
      }

      // Mark customer as deleted
      // In this case, we might want to implement a 'delete' method in the CustomerAggregate
      customerAggregate.delete();

      // Merge and publish events
      const aggregateContext =
        this.publisher.mergeObjectContext(customerAggregate);
      aggregateContext.commit();

      // Persist the deletion event
      await this.repository.saveEvents(
        id,
        aggregateContext.getUncommittedEvents(),
      );

      this.logger.log(`Successfully deleted customer ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete customer ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}

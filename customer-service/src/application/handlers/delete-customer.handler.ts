import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { DeleteCustomerCommand } from '../command/delete-customer.command';

@CommandHandler(DeleteCustomerCommand)
export class DeleteCustomerHandler
  implements ICommandHandler<DeleteCustomerCommand>
{
  //   private readonly logger = new Logger(DeleteCustomerHandler.name);

  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: DeleteCustomerCommand): Promise<void> {
    try {
      const { id } = command;
      //   this.logger.debug(`Starting deletion for customer ${id}`);

      // Load existing customer
      const customer = await this.repository.findById(id);
      if (!customer) {
        throw new NotFoundException(`Customer with ID ${id} not found`);
      }

      // Mark customer as deleted
      const customerAggregate = this.publisher.mergeObjectContext(customer);
      customerAggregate.commit();

      // Persist deletion event
      await this.repository.saveEvents(
        id,
        customerAggregate.getUncommittedEvents(),
      );

      //   this.logger.log(`Successfully deleted customer ${id}`);
    } catch (error) {
      //   this.logger.error(
      //     `Failed to delete customer: ${error.message}`,
      //     error.stack,
      //   );
      throw error;
    }
  }
}

import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { UpdateCustomerCommand } from '../command/update-customer.command';
import { CustomerResponseDto } from '../../interface/dtos/customer-response.dto';
import { IAppLogger } from '../../common/logger/logger.interface';
import {
  maskEmail,
  stringifySanitizeCustomerData,
} from '../../common/utils/sanitizer.util';

@CommandHandler(UpdateCustomerCommand)
export class UpdateCustomerHandler
  implements ICommandHandler<UpdateCustomerCommand>
{
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
    private readonly publisher: EventPublisher,
    private readonly emailUniqueChecker: EmailUniqueChecker,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('UpdateCustomerHandler');
  }

  async execute(command: UpdateCustomerCommand): Promise<CustomerResponseDto> {
    const { id, updates } = command;
    this.logger.debug(`Starting customer update for ID: ${id}`);

    try {
      // Log update payload (sanitized)
      this.logger.verbose(
        `Update payload: ${stringifySanitizeCustomerData(updates)}`,
      );

      // Load existing customer
      const customerAggregate = await this.repository.findById(id);
      if (!customerAggregate) {
        this.logger.warn(`Customer not found: ${id}`);
        throw new NotFoundException(`Customer not found`);
      }

      const customer = customerAggregate.getCustomer();
      this.logger.debug(
        `Found customer with email: ${maskEmail(customer.email)}`,
      );

      // Check email uniqueness if email is being updated
      if (updates.email && updates.email !== customer.email) {
        this.logger.debug(
          `Checking email uniqueness for: ${maskEmail(updates.email)}`,
        );
        const isEmailUnique = await this.emailUniqueChecker.isUnique(
          updates.email,
        );

        if (!isEmailUnique) {
          this.logger.warn(
            `Email conflict detected: ${maskEmail(updates.email)}`,
          );
          throw new ConflictException('Email already in use');
        }
      }

      // Apply updates to the aggregate
      customerAggregate.update(updates);
      this.logger.debug('Customer aggregate updated');

      // Merge and publish events
      const aggregateContext =
        this.publisher.mergeObjectContext(customerAggregate);
      aggregateContext.commit();
      this.logger.debug('Events committed to aggregate context');

      // Persist new events
      await this.repository.saveEvents(
        id,
        aggregateContext.getUncommittedEvents(),
      );
      this.logger.log(`Successfully updated customer: ${id}`);

      return new CustomerResponseDto(customerAggregate.getCustomer());
    } catch (error) {
      this.logger.error(
        `Failed to update customer ${id}: ${error.message}`,
        error.stack,
      );

      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw error;
    }
  }
}

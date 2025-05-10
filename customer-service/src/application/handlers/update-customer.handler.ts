import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { Customer } from '../../domain/customer/customer.entity';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { UpdateCustomerCommand } from '../command/update-customer.command';
import { BusinessRuleValidationException } from '../../common/exceptions/business-rule-validation.exception';
@CommandHandler(UpdateCustomerCommand)
export class UpdateCustomerHandler
  implements ICommandHandler<UpdateCustomerCommand>
{
  //   private readonly logger = new Logger(UpdateCustomerHandler.name);

  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
    private readonly publisher: EventPublisher,
    private readonly emailUniqueChecker: EmailUniqueChecker,
  ) {}

  async execute(command: UpdateCustomerCommand): Promise<Customer> {
    try {
      const { id, updates } = command;
      //   this.logger.debug(`Starting update for customer ${id}`);

      // Load existing customer
      const customer = await this.repository.findById(id);
      if (!customer) {
        throw new NotFoundException(`Customer with ID ${id} not found`);
      }

      // Check email uniqueness if email is being updated
      if (updates.email && updates.email !== customer.email) {
        const isEmailUnique = await this.emailUniqueChecker.isUnique(
          updates.email,
        );
        if (!isEmailUnique) {
          throw new BusinessRuleValidationException('Email already in use');
        }
      }

      // Apply updates
      const updatedCustomer = this.applyUpdates(customer, updates);

      // Merge and publish events
      const customerAggregate =
        this.publisher.mergeObjectContext(updatedCustomer);
      customerAggregate.commit();

      // Persist new events
      await this.repository.saveEvents(
        id,
        customerAggregate.getUncommittedEvents(),
      );

      //   this.logger.log(`Successfully updated customer ${id}`);
      return customerAggregate;
    } catch (error) {
      //   this.logger.error(
      //     `Failed to update customer: ${error.message}`,
      //     error.stack,
      //   );
      throw error;
    }
  }

  private applyUpdates(
    customer: Customer,
    updates: Partial<Customer>,
  ): Customer {
    // Create a new customer instance with updated values
    return Customer.create(customer.id, {
      firstName: updates.firstName ?? customer.firstName,
      lastName: updates.lastName ?? customer.lastName,
      dateOfBirth: updates.dateOfBirth ?? customer.dateOfBirth,
      email: updates.email ?? customer.email,
      phone: updates.phone ?? customer.phone,
      bankAccount: updates.bankAccount ?? customer.bankAccount,
    });
  }
}

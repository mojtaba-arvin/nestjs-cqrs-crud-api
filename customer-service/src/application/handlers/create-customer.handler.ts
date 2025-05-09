import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateCustomerCommand } from '../command/create-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';
import { CustomerUniqueChecker } from '../services/customer-unique-checker';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { EventPublisher } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';

@CommandHandler(CreateCustomerCommand)
export class CreateCustomerHandler
  implements ICommandHandler<CreateCustomerCommand>
{
  // private readonly logger = new Logger(CreateCustomerHandler.name);

  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly customerRepository: CustomerRepository,
    private readonly customerUniqueChecker: CustomerUniqueChecker,
    private readonly emailUniqueChecker: EmailUniqueChecker,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: CreateCustomerCommand): Promise<Customer> {
    try {
      const { firstName, lastName, dateOfBirth, email, phone, bankAccount } =
        command;

      // this.logger.debug(`Starting customer creation for email: ${email}`);

      // Validate uniqueness
      await this.validateUniqueness(firstName, lastName, dateOfBirth, email);

      // Generate ID and create customer
      const customerId = await this.customerRepository.nextId();
      const customer = Customer.create(customerId, {
        firstName,
        lastName,
        dateOfBirth,
        email,
        phone,
        bankAccount,
      });

      // Publish events
      const customerAggregate = this.publisher.mergeObjectContext(customer);
      customerAggregate.commit();

      // Persist events
      await this.customerRepository.saveEvents(
        customerId,
        customerAggregate.getUncommittedEvents(),
      );

      // this.logger.log(`Successfully created customer with ID: ${customerId}`);
      return customerAggregate;
    } catch (error) {
      // this.logger.error(
      //   `Failed to create customer: ${error.message}`,
      //   error.stack,
      // );
      throw error;
    }
  }

  private async validateUniqueness(
    firstName: string,
    lastName: string,
    dateOfBirth: Date,
    email: string,
  ): Promise<void> {
    const [isCustomerUnique, isEmailUnique] = await Promise.all([
      this.customerUniqueChecker.isUnique({ firstName, lastName, dateOfBirth }),
      this.emailUniqueChecker.isUnique(email),
    ]);

    if (!isCustomerUnique) {
      throw new BusinessRuleValidationException(
        'A customer with these personal details already exists',
      );
    }

    if (!isEmailUnique) {
      throw new BusinessRuleValidationException(
        'This email address is already registered',
      );
    }
  }
}

// Custom exception for business rules
export class BusinessRuleValidationException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessRuleValidationException';
  }
}

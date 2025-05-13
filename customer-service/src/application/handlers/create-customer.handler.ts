import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateCustomerCommand } from '../command/create-customer.command';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerAggregate } from '../../domain/customer/customer.aggregate';
import { CustomerUniqueChecker } from '../services/customer-unique-checker';
import { EmailUniqueChecker } from '../services/email-unique-checker';
import { CustomerResponseDto } from '../../interface/dtos/customer-response.dto';
import { ConflictException } from '@nestjs/common';
import { IAppLogger } from '../../common/logger/logger.interface';
import {
  maskEmail,
  stringifySanitizeCustomerData,
} from '../../common/utils/sanitizer.util';

@CommandHandler(CreateCustomerCommand)
export class CreateCustomerHandler
  implements ICommandHandler<CreateCustomerCommand>
{
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly customerRepository: CustomerRepository,
    private readonly customerUniqueChecker: CustomerUniqueChecker,
    private readonly emailUniqueChecker: EmailUniqueChecker,
    private readonly publisher: EventPublisher,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('CreateCustomerHandler');
  }

  async execute(command: CreateCustomerCommand): Promise<CustomerResponseDto> {
    const { firstName, lastName, dateOfBirth, email, phone, bankAccount } =
      command;
    this.logger.debug(
      'Starting customer creation process',
      JSON.stringify({ email: maskEmail(email) }),
    );

    try {
      // Validate uniqueness
      await this.validateUniqueness(firstName, lastName, dateOfBirth, email);

      // Generate ID
      const customerId = await this.customerRepository.nextId();
      this.logger.verbose(`Generated new customer ID: ${customerId}`);

      // Create the customer aggregate
      const customerAggregate = new CustomerAggregate({
        id: customerId,
        customerData: {
          firstName,
          lastName,
          dateOfBirth,
          email,
          phone,
          bankAccount,
        },
      });

      // Merge with context
      const customerContext =
        this.publisher.mergeObjectContext(customerAggregate);

      // 1. First save the customer to database
      await this.customerRepository.save(customerAggregate);
      this.logger.log('Customer saved to database successfully');

      // 2. Then save the events
      const uncommittedEvents = customerContext.getUncommittedEvents();
      if (uncommittedEvents.length > 0) {
        await this.customerRepository.saveEvents(customerId, uncommittedEvents);
        this.logger.verbose(`Saved ${uncommittedEvents.length} events`);
      }

      // 3. Commit the changes
      customerContext.commit();
      this.logger.log(`Successfully created customer ${customerId}`);

      return new CustomerResponseDto(customerAggregate.getCustomer());
    } catch (error) {
      this.logger.error(
        `Customer creation failed: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private async validateUniqueness(
    firstName: string,
    lastName: string,
    dateOfBirth: Date,
    email: string,
  ): Promise<void> {
    this.logger.debug(
      'Validating customer uniqueness',
      stringifySanitizeCustomerData({
        firstName,
        lastName,
        dateOfBirth,
        email,
      }),
    );

    const [isCustomerUnique, isEmailUnique] = await Promise.all([
      this.customerUniqueChecker.isUnique({ firstName, lastName, dateOfBirth }),
      this.emailUniqueChecker.isUnique(email),
    ]);

    if (!isCustomerUnique) {
      this.logger.warn(
        'Customer uniqueness validation failed - duplicate personal details',
      );
      throw new ConflictException(
        'A customer with these personal details already exists',
      );
    }

    if (!isEmailUnique) {
      this.logger.warn('Email uniqueness validation failed - duplicate email');
      throw new ConflictException('This email address is already registered');
    }

    this.logger.debug('Uniqueness validation passed');
  }
}

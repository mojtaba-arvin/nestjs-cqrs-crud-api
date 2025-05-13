import { Injectable, Inject } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { IAppLogger } from '../../common/logger/logger.interface';
import { stringifySanitizeCustomerData } from '../../common/utils/sanitizer.util';

export interface CustomerUniqueCheckInput {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
}

@Injectable()
export class CustomerUniqueChecker {
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly customerRepository: CustomerRepository,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('CustomerUniqueChecker');
  }

  async isUnique(input: CustomerUniqueCheckInput): Promise<boolean> {
    try {
      this.logger.verbose(
        `Checking customer uniqueness: ${stringifySanitizeCustomerData(input)}`,
      );

      const customerAggregates = await this.customerRepository.findAll();
      this.logger.debug(
        `Fetched ${customerAggregates.length} customers for comparison`,
      );

      const isDuplicate = customerAggregates.some((customerAggregate) => {
        if (!customerAggregate) return false;

        const customer = customerAggregate.getCustomer();
        const isMatch = this.compareCustomerData(customer, input);

        if (isMatch) {
          this.logger.warn(
            `Potential duplicate found for customer ID: ${customer.id}`,
          );
        }

        return isMatch;
      });

      this.logger.log(
        `Customer uniqueness check completed. Is unique: ${!isDuplicate}`,
      );
      return !isDuplicate;
    } catch (error) {
      this.logger.error(
        `Failed to check customer uniqueness: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private compareCustomerData(
    customer: { firstName: string; lastName: string; dateOfBirth: Date },
    input: CustomerUniqueCheckInput,
  ): boolean {
    const isFirstNameMatch =
      customer.firstName.toLowerCase() === input.firstName.toLowerCase();
    const isLastNameMatch =
      customer.lastName.toLowerCase() === input.lastName.toLowerCase();
    const isDateOfBirthMatch =
      customer.dateOfBirth.getTime() === input.dateOfBirth.getTime();

    this.logger.debug(
      `Comparison results - First: ${isFirstNameMatch}, ` +
        `Last: ${isLastNameMatch}, DOB: ${isDateOfBirthMatch}`,
    );

    return isFirstNameMatch && isLastNameMatch && isDateOfBirthMatch;
  }
}

import { Injectable, Inject } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';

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
  ) {}

  async isUnique(input: CustomerUniqueCheckInput): Promise<boolean> {
    const customers = await this.customerRepository.findAll();

    const isDuplicate = customers.some((customer) => {
      return (
        // no need to check for null or undefined as the constructor already validates
        customer.firstName.toLowerCase() === input.firstName.toLowerCase() &&
        customer.lastName.toLowerCase() === input.lastName.toLowerCase() &&
        customer.dateOfBirth.getTime() === input.dateOfBirth.getTime()
      );
    });

    return !isDuplicate;
  }
}

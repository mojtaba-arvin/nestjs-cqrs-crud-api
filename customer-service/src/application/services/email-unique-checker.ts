import { Injectable, Inject } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';

@Injectable()
export class EmailUniqueChecker {
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly customerRepository: CustomerRepository,
  ) {}

  async isUnique(email: string): Promise<boolean> {
    const customer = await this.customerRepository.findByEmail(email);
    return customer === null;
  }
}

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetCustomerQuery } from '../queries/get-customer.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';

@QueryHandler(GetCustomerQuery)
export class GetCustomerHandler implements IQueryHandler<GetCustomerQuery> {
  //   private readonly logger = new Logger(GetCustomerHandler.name);

  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
  ) {}

  async execute(query: GetCustomerQuery): Promise<Customer | null> {
    try {
      const { id } = query;
      //   this.logger.debug(`Fetching customer with ID: ${id}`);

      const customer = await this.repository.findById(id);

      if (!customer) {
        // this.logger.debug(`Customer not found with ID: ${id}`);
        throw new NotFoundException(`Customer with ID ${id} not found`);
      }

      // TODO: Add DTO mapping when interface layer is implemented
      // return this.mapToDto(customer);
      return customer;
    } catch (error) {
      //   this.logger.error(`Failed to fetch customer: ${error.message}`, error.stack);
      throw error;
    }
  }

  // TODO: Uncomment and implement when DTOs are ready
  // private mapToDto(customer: Customer): CustomerDto {
  //   return {
  //     id: customer.id,
  //     firstName: customer.firstName,
  //     lastName: customer.lastName,
  //     dateOfBirth: customer.dateOfBirth,
  //     email: customer.email,
  //     phone: customer.phone,
  //     bankAccount: customer.bankAccount,
  //   };
  // }
}

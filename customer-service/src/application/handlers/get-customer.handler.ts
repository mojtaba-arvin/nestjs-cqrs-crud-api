import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetCustomerQuery } from '../queries/get-customer.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerResponseDto } from '../../interface/dtos/customer-response.dto';
import { IAppLogger } from '../../common/logger/logger.interface';

@QueryHandler(GetCustomerQuery)
export class GetCustomerHandler implements IQueryHandler<GetCustomerQuery> {
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('GetCustomerHandler');
  }

  async execute(query: GetCustomerQuery): Promise<CustomerResponseDto | null> {
    const { id } = query;
    this.logger.debug(`Fetching customer with ID: ${id}`);

    try {
      const customerAggregate = await this.repository.findById(id);

      if (!customerAggregate) {
        this.logger.warn(`Customer not found with ID: ${id}`);
        throw new NotFoundException(`Customer not found`);
      }

      this.logger.log(`Successfully fetched customer with ID: ${id}`);
      return new CustomerResponseDto(customerAggregate.getCustomer());
    } catch (error) {
      this.logger.error(
        `Failed to fetch customer ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}

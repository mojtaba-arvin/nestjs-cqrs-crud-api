import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetAllCustomersQuery } from '../queries/get-all-customers.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';

@QueryHandler(GetAllCustomersQuery)
export class GetAllCustomersHandler
  implements IQueryHandler<GetAllCustomersQuery>
{
  //   private readonly logger = new Logger(GetAllCustomersHandler.name);

  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
  ) {}

  async execute(query: GetAllCustomersQuery): Promise<Customer[]> {
    try {
      //   this.logger.debug('Fetching all customers');

      // TODO: Consider adding pagination support from query.pagination
      // const { limit, offset } = query.pagination;

      // TODO: For event sourcing, we would:
      // 1. Get all customer IDs from event store
      // 2. Reconstruct each aggregate
      // 3. Return the list

      const customers = await this.repository.findAll();

      //   this.logger.debug(`Found ${customers.length} customers`);
      return customers;
    } catch (error) {
      //   this.logger.error('Failed to fetch customers', error.stack);
      throw error;
    }
  }
}

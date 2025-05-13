import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetAllCustomersQuery } from '../queries/get-all-customers.query';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { CustomerResponseDto } from '../../interface/dtos/customer-response.dto';
import { PaginatedResponseDto } from '../../interface/dtos/pagination-response.dto';
import { IAppLogger } from '../../common/logger/logger.interface';

@QueryHandler(GetAllCustomersQuery)
export class GetAllCustomersHandler
  implements IQueryHandler<GetAllCustomersQuery>
{
  constructor(
    @Inject('CUSTOMER_REPOSITORY')
    private readonly repository: CustomerRepository,
    @Inject('ILogger') private readonly logger: IAppLogger,
  ) {
    this.logger.setContext('GetAllCustomersHandler');
  }

  async execute(
    query: GetAllCustomersQuery,
  ): Promise<PaginatedResponseDto<CustomerResponseDto>> {
    this.logger.debug(
      'Fetching all customers with pagination',
      JSON.stringify({
        page: query.pagination.page,
        limit: query.pagination.limit,
      }),
    );

    try {
      const page = query.pagination.page || 1;
      const limit = query.pagination.limit || 10;
      const offset = (page - 1) * limit;

      const [customerAggregates, total] = await Promise.all([
        this.repository.findAll({
          limit: Number(limit),
          offset: Number(offset),
        }),
        this.repository.count(),
      ]);

      const customerDtos = customerAggregates.map(
        (c) => new CustomerResponseDto(c.getCustomer()),
      );

      this.logger.log(
        `Successfully fetched ${customerDtos.length} of ${total} customers`,
      );
      return new PaginatedResponseDto(customerDtos, {
        total,
        page,
        limit,
      });
    } catch (error) {
      this.logger.error('Failed to fetch customers', error.stack);
      throw error;
    }
  }
}

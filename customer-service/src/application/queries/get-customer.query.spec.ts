import { GetCustomerQuery } from './get-customer.query';

describe('GetCustomerQuery', () => {
  const validId = '123e4567-e89b-12d3-a456-426614174000';

  it('should be defined with customer id', () => {
    const query = new GetCustomerQuery(validId);
    expect(query).toBeDefined();
    expect(query.id).toBe(validId);
  });
});

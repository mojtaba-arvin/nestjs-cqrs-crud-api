import { GetAllCustomersQuery } from './get-all-customers.query';

describe('GetAllCustomersQuery', () => {
  it('should be defined with no parameters', () => {
    const query = new GetAllCustomersQuery();
    expect(query).toBeDefined();
    expect(query).toBeInstanceOf(GetAllCustomersQuery);
  });

  it('should accept optional pagination parameters', () => {
    const query = new GetAllCustomersQuery({ limit: 10, offset: 20 });
    expect(query.pagination).toEqual({ limit: 10, offset: 20 });
  });

  it('should have default empty pagination if not provided', () => {
    const query = new GetAllCustomersQuery();
    expect(query.pagination).toEqual({});
  });
});

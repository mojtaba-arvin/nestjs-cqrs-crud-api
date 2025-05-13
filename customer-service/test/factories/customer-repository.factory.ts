import { CustomerRepository } from '../../src/domain/customer/customer.repository';

export function createMockCustomerRepository(): jest.Mocked<CustomerRepository> {
  return {
    nextId: jest.fn(),
    saveEvents: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    findByEmail: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
  } as jest.Mocked<CustomerRepository>;
}

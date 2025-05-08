import { CustomerRepository } from './customer.repository';

describe('CustomerRepository Interface', () => {
  // Minimal mock that just tracks method calls
  const mockRepository: CustomerRepository = {
    saveEvents: jest.fn().mockResolvedValue(undefined),
    findById: jest.fn().mockResolvedValue(null),
    findAll: jest.fn().mockResolvedValue([]),
    findByEmail: jest.fn().mockResolvedValue(null),
  };

  it('should have required methods', () => {
    expect(mockRepository.saveEvents).toBeDefined();
    expect(mockRepository.findById).toBeDefined();
    expect(mockRepository.findAll).toBeDefined();
    expect(mockRepository.findByEmail).toBeDefined();
  });

  it('saveEvents should accept customerId and events', async () => {
    const customerId = 'test123';
    const events = [{ type: 'TestEvent' }];
    await mockRepository.saveEvents(customerId, events);
    expect(mockRepository.saveEvents).toHaveBeenCalledWith(customerId, events);
  });

  it('findById should accept customerId and return Promise', async () => {
    const result = await mockRepository.findById('test123');
    expect(result).toBeNull(); // Default mock returns null
  });

  it('findAll should return Promise of array', async () => {
    const result = await mockRepository.findAll();
    expect(Array.isArray(result)).toBe(true);
  });

  it('findByEmail should accept email and return Promise', async () => {
    const result = await mockRepository.findByEmail('test@example.com');
    expect(result).toBeNull(); // Default mock returns null
  });
});

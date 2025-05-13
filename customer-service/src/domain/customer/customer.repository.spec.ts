import { CustomerRepository } from './customer.repository';

describe('CustomerRepository Interface', () => {
  // Minimal mock that just tracks method calls
  const mockRepository: CustomerRepository = {
    nextId: jest.fn().mockResolvedValue('mock-id'),
    saveEvents: jest.fn().mockResolvedValue(undefined),
    findById: jest.fn().mockResolvedValue(null),
    findAll: jest.fn().mockResolvedValue([]),
    findByEmail: jest.fn().mockResolvedValue(null),
    save: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined),
    count: jest.fn().mockResolvedValue(0),
  };

  it('should have required methods', () => {
    expect('nextId' in mockRepository).toBe(true);
    expect('saveEvents' in mockRepository).toBe(true);
    expect('findById' in mockRepository).toBe(true);
    expect('findAll' in mockRepository).toBe(true);
    expect('findByEmail' in mockRepository).toBe(true);
    expect('save' in mockRepository).toBe(true);
    expect('delete' in mockRepository).toBe(true);
  });

  it('nextId should return a string ID', async () => {
    const id = await mockRepository.nextId();
    expect(typeof id).toBe('string');
  });

  it('saveEvents should accept customerId and events', async () => {
    const customerId = 'test123';
    const events = [{ type: 'TestEvent' }];
    await mockRepository.saveEvents(customerId, events);
    const saveEventsSpy = jest.spyOn(mockRepository, 'saveEvents');
    expect(saveEventsSpy).toHaveBeenCalledWith(customerId, events);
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

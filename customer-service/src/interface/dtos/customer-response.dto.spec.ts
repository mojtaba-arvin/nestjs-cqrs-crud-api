import { CustomerResponseDto } from './customer-response.dto';
import { Customer } from '../../domain/customer/customer.entity';

describe('CustomerResponseDto', () => {
  it('should map from Customer entity correctly', () => {
    const customer = Customer.create('c-123', {
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
      phone: '+14155552671',
      bankAccount: 'DE44500105175407324931',
      dateOfBirth: new Date('1992-05-10'),
    });

    const dto = new CustomerResponseDto(customer);

    expect(dto).toEqual({
      id: 'c-123',
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
      phone: '+14155552671',
      bankAccount: 'DE44500105175407324931',
    });
  });
});

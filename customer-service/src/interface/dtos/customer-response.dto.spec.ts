import { CustomerResponseDto } from './customer-response.dto';
import { Customer } from '../../domain/customer/customer.entity';
import { CUSTOMER_REQUEST_BODY } from '../../../test/mocks/customer.mock';

describe('CustomerResponseDto', () => {
  let customer: Customer;

  beforeEach(() => {
    customer = Customer.fromInterface({
      ...CUSTOMER_REQUEST_BODY,
      dateOfBirth: new Date(CUSTOMER_REQUEST_BODY.dateOfBirth),
    });
  });

  it('should map from Customer entity correctly', () => {
    const dto = new CustomerResponseDto(customer);

    expect(dto.id).toBe(customer.id);
    expect(dto.firstName).toBe(customer.firstName);
    expect(dto.lastName).toBe(customer.lastName);
    expect(dto.dateOfBirth).toEqual(customer.dateOfBirth);
    expect(dto.email).toBe(customer.email);
    expect(dto.phone).toBe(customer.phone);
    expect(dto.bankAccount).toBe(customer.bankAccount);
  });
});

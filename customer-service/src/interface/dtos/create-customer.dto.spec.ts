import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

describe('CreateCustomerDto', () => {
  const validPayload = {
    firstName: 'Moj',
    lastName: 'Arv',
    dateOfBirth: '1990-01-01',
    email: 'moj@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  };

  it('should fail if email is invalid', async () => {
    const dto = plainToInstance(CreateCustomerDto, {
      ...validPayload,
      email: 'invalid-email',
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('email');
  });

  it('should fail if phone is not valid', async () => {
    const dto = plainToInstance(CreateCustomerDto, {
      ...validPayload,
      phone: '12345',
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('phone');
  });

  it('should fail if required fields are missing', async () => {
    const dto = plainToInstance(CreateCustomerDto, {});
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if any required field is null', async () => {
    const dto = plainToInstance(CreateCustomerDto, {
      ...validPayload,
      firstName: null,
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('firstName');
  });
});

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

describe('CreateCustomerDto', () => {
  const validPayload = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    firstName: 'Moj',
    lastName: 'Arv',
    dateOfBirth: '1990-01-01',
    email: 'moj@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  };

  it('should validate a correct DTO', async () => {
    const dto = plainToInstance(CreateCustomerDto, validPayload);
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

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
});

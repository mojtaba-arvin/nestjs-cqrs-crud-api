import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { UpdateCustomerDto } from './update-customer.dto';

describe('UpdateCustomerDto', () => {
  const validPayload = {
    firstName: 'Moj',
    lastName: 'Arv',
    dateOfBirth: '1990-01-01',
    email: 'moj@example.com',
    phone: '+14155552671',
    bankAccount: 'DE44500105175407324931',
  };

  it('should validate successfully with all optional fields provided', async () => {
    const dto = plainToInstance(UpdateCustomerDto, validPayload);
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation if no fields are provided', async () => {
    const dto = plainToInstance(UpdateCustomerDto, {});

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail validation with invalid email and date', async () => {
    const dto = plainToInstance(UpdateCustomerDto, {
      email: 'not-an-email',
      dateOfBirth: 'not-a-date',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);

    const errorProperties = errors.map((err) => err.property);
    expect(errorProperties).toContain('email');
    expect(errorProperties).toContain('dateOfBirth');
  });

  it('should fail validation if a field is not string type', async () => {
    const dto = plainToInstance(UpdateCustomerDto, {
      firstName: 123,
      phone: true,
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);

    const errorProperties = errors.map((err) => err.property);
    expect(errorProperties).toContain('firstName');
    expect(errorProperties).toContain('phone');
  });
});

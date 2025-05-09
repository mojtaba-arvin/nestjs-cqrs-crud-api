import { PhoneNumber } from './phone-number.validator';
import { BadRequestException } from '@nestjs/common';

describe('PhoneNumber Value Object', () => {
  it('should create a valid phone number object for a valid mobile number', () => {
    const validPhoneNumber = '+989121234567'; // international format
    const phone = new PhoneNumber(validPhoneNumber);

    expect(phone.getValue()).toBe(validPhoneNumber);
  });

  it('should throw an error for an invalid phone number format', () => {
    const invalidPhoneNumber = '12345';

    expect(() => new PhoneNumber(invalidPhoneNumber)).toThrow(
      BadRequestException,
    );
  });

  it('should format local phone number to E.164 format', () => {
    const localPhoneNumber = '09121234567'; // local format
    const phone = new PhoneNumber(localPhoneNumber, 'IR');

    expect(phone.getValue()).toBe('+989121234567');
  });
});

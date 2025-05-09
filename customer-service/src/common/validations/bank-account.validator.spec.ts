import { BankAccountNumber } from './bank-account.validator';
import { BadRequestException } from '@nestjs/common';

describe('BankAccountNumber', () => {
  it('should accept valid IBAN', () => {
    const validIBAN = 'IR820540102680020817909002';
    const account = new BankAccountNumber(validIBAN);
    expect(account.getValue()).toBe(validIBAN);
  });

  it('should reject invalid IBAN format', () => {
    const invalidIBAN = 'IR1234567890';
    expect(() => new BankAccountNumber(invalidIBAN)).toThrow(
      BadRequestException,
    );
  });

  it('should reject IBAN with invalid characters', () => {
    const invalidIBAN = 'IR82-0540-1026-8002';
    expect(() => new BankAccountNumber(invalidIBAN)).toThrow(
      BadRequestException,
    );
  });
});

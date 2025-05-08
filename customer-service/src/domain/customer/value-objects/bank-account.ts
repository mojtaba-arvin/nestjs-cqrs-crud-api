import { BadRequestException } from '@nestjs/common';
import { isValid, electronicFormat } from 'iban';

export class BankAccountNumber {
  private readonly value: string;

  constructor(accountNumber: string) {
    const normalized = electronicFormat(accountNumber);

    if (!isValid(normalized)) {
      throw new BadRequestException('Invalid bank account number format');
    }

    this.value = normalized;
  }

  getValue(): string {
    return this.value;
  }
}

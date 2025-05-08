import { BadRequestException } from '@nestjs/common';

export class BankAccountNumber {
  private readonly value: string;

  constructor(accountNumber: string) {
    if (!accountNumber) {
      throw new BadRequestException('Bank account cannot be empty');
    }
    if (!BankAccountNumber.isValidIBAN(accountNumber)) {
      throw new BadRequestException('Invalid bank account number format');
    }
    this.value = accountNumber.replace(/\s+/g, '').toUpperCase();
  }

  getValue(): string {
    return this.value;
  }

  private static isValidIBAN(iban: string): boolean {
    const ibanClean = iban.replace(/\s+/g, '').toUpperCase();

    if (!/^[A-Z]{2}[0-9A-Z]{13,30}$/.test(ibanClean)) return false;

    const rearranged = ibanClean.slice(4) + ibanClean.slice(0, 4);
    const numericIBAN = rearranged.replace(/[A-Z]/g, (char) =>
      (char.charCodeAt(0) - 55).toString(),
    );

    let remainder = '';
    for (const digit of numericIBAN) {
      remainder = (BigInt(remainder + digit) % 97n).toString();
    }

    return BigInt(remainder) === 1n;
  }
}

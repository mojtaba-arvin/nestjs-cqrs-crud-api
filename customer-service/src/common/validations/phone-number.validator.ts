import {
  PhoneNumberUtil,
  PhoneNumberFormat,
  PhoneNumber as GooglePhoneNumber,
} from 'google-libphonenumber';
import { BadRequestException } from '@nestjs/common';

// Explicitly type the phoneUtil instance
const phoneUtil: PhoneNumberUtil = PhoneNumberUtil.getInstance();

export class PhoneNumber {
  private readonly value: string;

  constructor(phoneNumber: string, countryCode: string = 'IR') {
    if (!phoneNumber) {
      throw new BadRequestException('Phone number cannot be empty');
    }
    try {
      // Explicitly type the parsed number
      const parsedNumber: GooglePhoneNumber = phoneUtil.parse(
        phoneNumber,
        countryCode,
      );

      if (!phoneUtil.isValidNumber(parsedNumber)) {
        throw new BadRequestException('Invalid phone number format');
      }

      this.value = phoneUtil.format(parsedNumber, PhoneNumberFormat.E164);
    } catch (error) {
      // Properly type the error
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Invalid phone number format');
    }
  }

  getValue(): string {
    return this.value;
  }
}

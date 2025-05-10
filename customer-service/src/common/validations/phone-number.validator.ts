import {
  PhoneNumberUtil,
  PhoneNumberFormat,
  PhoneNumber as GooglePhoneNumber,
} from 'google-libphonenumber';
import { BadRequestException } from '@nestjs/common';

// Explicitly type the phoneUtil instance
const phoneUtil: PhoneNumberUtil = PhoneNumberUtil.getInstance();

export class PhoneNumber {
  private readonly e164Format: string;

  constructor(
    phoneNumber: string,
    countryCode: string = process.env.COUNTRY_CODE || 'AE',
  ) {
    this.e164Format = this.validateAndFormat(phoneNumber, countryCode);
  }

  private validateAndFormat(phone: string, countryCode: string): string {
    if (!phone?.trim()) {
      throw new BadRequestException('Phone number cannot be empty');
    }
    try {
      // Explicitly type the parsed number
      const parsedNumber: GooglePhoneNumber = phoneUtil.parse(
        phone,
        countryCode,
      );

      if (!phoneUtil.isValidNumber(parsedNumber)) {
        throw new BadRequestException('Invalid phone number format');
      }

      return phoneUtil.format(parsedNumber, PhoneNumberFormat.E164);
    } catch (error) {
      // Properly type the error
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Invalid phone number format');
    }
  }

  // For database storage
  public toStorage(): string {
    return this.e164Format;
  }

  // For domain usage
  public getValue(): string {
    return this.e164Format;
  }

  // Optional: Format for display
  public toDisplayFormat(): string {
    const parsedNumber = phoneUtil.parse(this.e164Format);
    return phoneUtil.format(parsedNumber, PhoneNumberFormat.INTERNATIONAL);
  }
}

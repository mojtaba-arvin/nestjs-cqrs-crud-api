import { IsEmail, validateSync } from 'class-validator';
import { BadRequestException } from '@nestjs/common';

export class Email {
  @IsEmail({}, { message: 'Invalid email format' })
  private readonly value: string;

  constructor(email: string) {
    // Assign the raw value
    this.value = email;

    // Validate the current instance; if invalid, throw BadRequestException
    const errors = validateSync(this);
    if (errors.length > 0) {
      throw new BadRequestException('Invalid email format');
    }
  }

  /** Returns the validated email string */
  getValue(): string {
    return this.value;
  }
}

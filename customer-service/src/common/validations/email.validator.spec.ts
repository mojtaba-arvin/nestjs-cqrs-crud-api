import { BadRequestException } from '@nestjs/common';
import { Email } from './email.validator';

describe('Email Value Object', () => {
  it('accepts a valid email without throwing', () => {
    const validEmail = 'test@example.com';
    expect(() => new Email(validEmail)).not.toThrow();
    const emailObj = new Email(validEmail);
    expect(emailObj.getValue()).toBe(validEmail);
  });

  it('rejects an invalid email (missing "@")', () => {
    expect(() => new Email('invalidemail.com')).toThrow(BadRequestException);
  });

  it('rejects an invalid email (missing domain)', () => {
    expect(() => new Email('no-domain@')).toThrow(BadRequestException);
  });

  it('rejects an empty string', () => {
    expect(() => new Email('')).toThrow(BadRequestException);
  });

  it('accepts a valid email with subdomain and plus sign', () => {
    const validEmail = 'user.name+tag@sub.domain.org';
    expect(() => new Email(validEmail)).not.toThrow();
    const emailObj = new Email(validEmail);
    expect(emailObj.getValue()).toBe(validEmail);
  });

  it('rejects an invalid email with spaces', () => {
    expect(() => new Email('bad email@example.com')).toThrow(
      BadRequestException,
    );
  });

  it('rejects an email with illegal characters', () => {
    expect(() => new Email('test@exa mple.com')).toThrow(BadRequestException);
  });
});

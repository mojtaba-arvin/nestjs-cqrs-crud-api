/**
 * Utility functions for masking and redacting sensitive customer data
 * to ensure safe logging and debugging.
 */

/**
 * Masks an email address by showing the first two characters of the local part,
 * replacing the rest with asterisks, and keeping the domain intact.
 * e.g. "john.doe@example.com" -> "jo***@example.com"
 */
export function maskEmail(email: string): string {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!domain) return '';
  const visible = local.substring(0, 2);
  return `${visible}***@${domain}`;
}

/**
 * Masks a last name by showing only the first character and appending asterisks.
 * e.g. "Doe" -> "D***"
 */
export function maskLastName(lastName: string): string {
  if (!lastName) return '';
  return `${lastName.charAt(0)}***`;
}

/**
 * Redacts a bank account or similarly sensitive numeric field entirely.
 */
export function redactBankAccount(): string {
  return '***REDACTED***';
}

/**
 * Masks a phone number by showing country code and first 2 digits,
 * then redacting the middle, and showing the last 2 digits.
 * e.g. "+14155552671" -> "+1 41***71"
 */
export function maskPhoneNumber(phone: string): string {
  if (!phone) return '';
  // preserve leading "+" and country code (digits until first non-digit)
  const match = phone.match(/^(\+?\d{1,3})(\d+)(\d{2})$/);
  if (!match) return '***REDACTED***';
  const [, country, middle, last] = match;
  const maskedMiddle = middle.replace(/\d/g, '*');
  return `${country}${maskedMiddle}${last}`;
}

/**
 * Sanitizes a full customer object, masking or redacting known sensitive fields.
 * Leaves non-sensitive identifiers (e.g. internal IDs) intact for correlation.
 */
export function sanitizeCustomerRecords(
  data: Record<string, any>,
): Record<string, any> {
  if (!data) return data;
  const sanitized = { ...data };

  if (sanitized.email) {
    sanitized.email = maskEmail(sanitized.email);
  }
  if (sanitized.lastName) {
    sanitized.lastName = maskLastName(sanitized.lastName);
  }
  if (sanitized.bankAccount) {
    sanitized.bankAccount = redactBankAccount();
  }
  if (sanitized.phone) {
    sanitized.phone = maskPhoneNumber(sanitized.phone);
  }
  if (sanitized.dateOfBirth instanceof Date) {
    // Log only YYYY-MM-DD
    sanitized.dateOfBirth = sanitized.dateOfBirth.toISOString().split('T')[0];
  }
  return sanitized;
}

export function stringifySanitizeCustomerData(
  data: Record<string, any>,
): string {
  const payload: Record<string, any> = sanitizeCustomerRecords(data);
  return JSON.stringify(payload);
}

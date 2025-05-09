export class BusinessRuleValidationException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessRuleValidationException';
  }
}

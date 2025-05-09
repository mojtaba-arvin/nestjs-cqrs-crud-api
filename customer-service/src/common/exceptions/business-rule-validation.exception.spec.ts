import { BusinessRuleValidationException } from './business-rule-validation.exception';

describe('BusinessRuleValidationException', () => {
  it('should be an instance of Error', () => {
    expect(new BusinessRuleValidationException('msg')).toBeInstanceOf(Error);
  });
});

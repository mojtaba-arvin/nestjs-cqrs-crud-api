import { validate as isUUID } from 'uuid';

export class GetCustomerQuery {
  constructor(public readonly id: string) {
    this.validate();
  }

  private validate(): void {
    if (!isUUID(this.id)) {
      throw new Error('Invalid UUID format');
    }
  }
}

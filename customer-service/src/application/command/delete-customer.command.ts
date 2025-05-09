import { validate as isUUID } from 'uuid';

export class DeleteCustomerCommand {
  constructor(public readonly id: string) {
    this.validate();
  }

  private validate(): void {
    if (!this.id) {
      throw new Error('Customer ID cannot be empty');
    }

    if (!isUUID(this.id)) {
      throw new Error('Invalid UUID format');
    }
  }
}

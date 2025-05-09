interface PaginationOptions {
  limit?: number;
  offset?: number;
}

export class GetAllCustomersQuery {
  constructor(public readonly pagination: PaginationOptions = {}) {
    this.validate();
  }

  private validate(): void {
    if (this.pagination.limit && this.pagination.limit < 0) {
      throw new Error('Limit cannot be negative');
    }

    if (this.pagination.offset && this.pagination.offset < 0) {
      throw new Error('Offset cannot be negative');
    }
  }
}

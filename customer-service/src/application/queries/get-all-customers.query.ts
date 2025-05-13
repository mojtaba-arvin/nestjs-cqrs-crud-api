interface PaginationOptions {
  page?: number;
  limit?: number;
}

export class GetAllCustomersQuery {
  constructor(public readonly pagination: PaginationOptions = {}) {
    this.validate();
  }

  private validate(): void {
    if (this.pagination.limit && this.pagination.limit < 0) {
      throw new Error('Limit cannot be negative');
    }

    if (this.pagination.page && this.pagination.page < 1) {
      throw new Error('Page must be greater than 0');
    }
  }
}

import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { LoggerModule } from './common/logger/logger.module';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { CustomerController } from './interface/controllers/customer.controller';
import { CustomerPrismaRepository } from './infrastructure/repositories/customer.repository';
import { EventStoreRepository } from './infrastructure/repositories/event-store.repository';
import { CustomerUniqueChecker } from './application/services/customer-unique-checker';
import { EmailUniqueChecker } from './application/services/email-unique-checker';
import { CreateCustomerHandler } from './application/handlers/create-customer.handler';
import { UpdateCustomerHandler } from './application/handlers/update-customer.handler';
import { DeleteCustomerHandler } from './application/handlers/delete-customer.handler';
import { GetCustomerHandler } from './application/handlers/get-customer.handler';
import { GetAllCustomersHandler } from './application/handlers/get-all-customers.handler';
import { AppLogger } from './common/logger/logger.service';

@Module({
  imports: [
    LoggerModule.forRoot(),
    LoggerModule.forRoot(),
    CqrsModule,
    PrismaModule,
  ],
  controllers: [CustomerController],
  providers: [
    {
      provide: 'CUSTOMER_REPOSITORY',
      useClass: CustomerPrismaRepository,
    },
    {
      provide: 'EVENT_STORE_REPOSITORY',
      useClass: EventStoreRepository,
    },
    CustomerUniqueChecker,
    EmailUniqueChecker,
    CreateCustomerHandler,
    UpdateCustomerHandler,
    DeleteCustomerHandler,
    GetCustomerHandler,
    GetAllCustomersHandler,
    AppLogger, // Make AppLogger available for injection
  ],
})
export class AppModule {}

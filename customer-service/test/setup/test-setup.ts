import { Test } from '@nestjs/testing';
import { PrismaModuleMock } from '../mocks/prisma-module.mock';
import dbSetup from './db-setup';

beforeAll(async () => {
  await dbSetup();

  global.testModule = await Test.createTestingModule({
    imports: [
      PrismaModuleMock.forRoot({
        db: {
          url:
            process.env.TEST_DATABASE_URL ||
            'postgresql://user:password@customer-test-db:5432/test_db?schema=test',
        },
      }),
    ],
  }).compile();
});

afterAll(async () => {
  await global.testModule?.close();
});

import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthCheckService, HealthCheckResult } from '@nestjs/terminus';
import { DatabaseHealthIndicator } from '../../infrastructure/health/prisma.health';
import { AppLogger } from '../../common/logger/logger.service';
import { mockLogger } from '@test/mocks/logger.mock';

describe('HealthController', () => {
  let controller: HealthController;
  let mockHealthCheckService: jest.Mocked<HealthCheckService>;
  let mockPrismaHealthIndicator: jest.Mocked<DatabaseHealthIndicator>;

  beforeEach(async () => {
    mockHealthCheckService = {
      check: jest.fn().mockResolvedValue({
        status: 'ok',
        info: { database: { status: 'up' } },
        details: { database: { status: 'up' } },
      } as HealthCheckResult),
    } as any;

    mockPrismaHealthIndicator = {
      isHealthy: jest.fn().mockResolvedValue({
        database: { status: 'up' },
      }),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthCheckService,
          useValue: mockHealthCheckService,
        },
        {
          provide: DatabaseHealthIndicator,
          useValue: mockPrismaHealthIndicator,
        },
        {
          provide: AppLogger,
          useValue: mockLogger,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check', () => {
    it('should return health status', async () => {
      const result = await controller.check();
      expect(result).toEqual({
        status: 'ok',
        info: { database: { status: 'up' } },
        details: { database: { status: 'up' } },
      });
      expect(mockHealthCheckService.check).toHaveBeenCalled();
    });
  });
});

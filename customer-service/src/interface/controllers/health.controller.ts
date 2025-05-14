import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { DatabaseHealthIndicator } from '../../infrastructure/health/prisma.health';
import { AppLogger } from '../../common/logger/logger.service';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private prismaHealth: DatabaseHealthIndicator,
    private readonly logger: AppLogger,
  ) {
    this.logger.setContext(HealthController.name);
  }

  @Get()
  @HealthCheck()
  check() {
    this.logger.log('Health check called');
    return this.health.check([() => this.prismaHealth.isHealthy('database')]);
  }
}

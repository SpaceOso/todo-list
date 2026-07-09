import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseHealthService } from './database-health.service';
import { MetricsService } from '../metrics/metrics.service';

const startTime = Date.now();

@Controller()
export class HealthController {
  constructor(
    private readonly databaseHealth: DatabaseHealthService,
    private readonly metrics: MetricsService,
  ) {}

  @Get('health')
  liveness() {
    return {
      status: 'ok',
      uptime: Math.floor((Date.now() - startTime) / 1000),
      version: process.env.APP_VERSION || 'dev',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  async readiness() {
    const database = await this.databaseHealth.check();
    this.metrics.setDbHealth(database.healthy);

    if (!database.healthy) {
      throw new ServiceUnavailableException({
        status: 'not_ready',
        checks: { database },
      });
    }

    return {
      status: 'ready',
      checks: { database },
    };
  }
}

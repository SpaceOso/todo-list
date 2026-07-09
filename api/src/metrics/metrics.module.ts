import { Global, Module } from '@nestjs/common';
import {
  makeCounterProvider,
  makeGaugeProvider,
  PrometheusModule,
} from '@willsoto/nestjs-prometheus';
import { MetricsService } from './metrics.service';

@Global()
@Module({
  imports: [
    PrometheusModule.register({
      path: '/metrics',
      defaultMetrics: { enabled: true },
    }),
  ],
  providers: [
    makeCounterProvider({
      name: 'todo_operations_total',
      help: 'Total number of todo CRUD operations',
      labelNames: ['operation', 'status'],
    }),
    makeGaugeProvider({
      name: 'db_health_status',
      help: 'Database health status (1=healthy, 0=unhealthy)',
    }),
    MetricsService,
  ],
  exports: [MetricsService],
})
export class MetricsModule {}

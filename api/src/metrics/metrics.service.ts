import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Gauge } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('todo_operations_total')
    private readonly todoOperations: Counter<string>,
    @InjectMetric('db_health_status')
    private readonly dbHealthGauge: Gauge<string>,
  ) {}

  recordTodoOperation(operation: string, status: string): void {
    this.todoOperations.inc({ operation, status });
  }

  setDbHealth(healthy: boolean): void {
    this.dbHealthGauge.set(healthy ? 1 : 0);
  }
}

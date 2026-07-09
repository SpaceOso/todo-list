import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthController } from './health.controller';
import { DatabaseHealthService } from './database-health.service';
import { MetricsModule } from '../metrics/metrics.module';
import { Todo } from '../todos/todo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Todo]), MetricsModule],
  controllers: [HealthController],
  providers: [DatabaseHealthService],
  exports: [DatabaseHealthService],
})
export class HealthModule {}

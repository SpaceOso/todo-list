import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { HealthModule } from './health/health.module';
import { MetricsModule } from './metrics/metrics.module';
import { Todo } from './todos/todo.entity';
import { TodosModule } from './todos/todos.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL || 'info',
        formatters: {
          level: (label) => ({ level: label }),
        },
        base: {
          service: 'todo-api',
          version: process.env.APP_VERSION || 'dev',
          environment: process.env.NODE_ENV || 'development',
        },
        timestamp: () => `,"time":"${new Date().toISOString()}"`,
        autoLogging: {
          ignore: (req) => req.url === '/metrics' || req.url === '/health',
        },
      },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: [Todo],
        synchronize:
          config.get<string>('NODE_ENV') !== 'production' ||
          config.get<string>('TYPEORM_SYNCHRONIZE') === 'true',
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),
    MetricsModule,
    HealthModule,
    TodosModule,
  ],
})
export class AppModule {}

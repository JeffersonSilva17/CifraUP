import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ApiExceptionFilter } from './common/filters/api-exception.filter';
import { GenerationJobsModule } from './modules/generation-jobs/generation-jobs.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [HealthModule, GenerationJobsModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: ApiExceptionFilter,
    },
  ],
})
export class AppModule {}
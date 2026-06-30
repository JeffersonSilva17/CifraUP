import { Injectable } from '@nestjs/common';
import type {
  CreateGenerationJobInput,
  GenerationJob,
  GenerationJobRepository,
  UpdateGenerationJobStatusInput,
} from '@cifraup/domain';

import {
  toDomainGenerationJob,
  toGenerationJobCreateInput,
  toGenerationJobStatusUpdateInput,
} from '../mappers/prisma-generation.mapper';
import { GenerationJobLogger } from '../../../observability/generation-job-logger';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaGenerationJobRepository implements GenerationJobRepository {
  private readonly generationJobLogger = new GenerationJobLogger();

  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateGenerationJobInput): Promise<GenerationJob> {
    const record = await this.prisma.generationJob.create({
      data: toGenerationJobCreateInput(input),
    });

    const job = toDomainGenerationJob(record);
    this.generationJobLogger.logCreated({
      jobId: job.id,
      songReferenceId: job.songReferenceId,
      status: job.status,
    });

    return job;
  }

  async findById(id: string): Promise<GenerationJob | null> {
    const record = await this.prisma.generationJob.findUnique({
      where: { id },
    });

    return record ? toDomainGenerationJob(record) : null;
  }

  async updateStatus(
    input: UpdateGenerationJobStatusInput
  ): Promise<GenerationJob> {
    const record = await this.prisma.generationJob.update({
      where: { id: input.id },
      data: toGenerationJobStatusUpdateInput(input),
    });

    const job = toDomainGenerationJob(record);
    this.generationJobLogger.logStatusUpdated({
      jobId: job.id,
      status: job.status,
      failureReason: job.failureReason,
    });

    return job;
  }
}

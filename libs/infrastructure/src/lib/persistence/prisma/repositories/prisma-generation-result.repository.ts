import { Injectable } from '@nestjs/common';
import type {
  GenerationResult,
  GenerationResultRepository,
  UpsertGenerationResultInput,
} from '@cifraup/domain';

import {
  toDomainGenerationResult,
  toGenerationResultCreateInput,
  toGenerationResultUpdateInput,
} from '../mappers/prisma-generation.mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaGenerationResultRepository
  implements GenerationResultRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async findByJobId(generationJobId: string): Promise<GenerationResult | null> {
    const record = await this.prisma.generationResult.findUnique({
      where: { generationJobId },
    });

    return record ? toDomainGenerationResult(record) : null;
  }

  async upsert(
    input: UpsertGenerationResultInput
  ): Promise<GenerationResult> {
    const record = await this.prisma.generationResult.upsert({
      where: { generationJobId: input.generationJobId },
      create: toGenerationResultCreateInput(input),
      update: toGenerationResultUpdateInput(input),
    });

    return toDomainGenerationResult(record);
  }
}

import type {
  CreateGenerationJobInput,
  CreateSongReferenceInput,
  GenerationJob,
  GenerationJobStatus,
  GenerationResult,
  SongReference,
  UpdateGenerationJobStatusInput,
  UpsertGenerationResultInput,
} from '@cifraup/domain';

import {
  Prisma,
  PrismaGenerationJobStatus,
} from '../prisma-generated';
import type {
  GenerationJobModel,
  GenerationResultModel,
  SongReferenceModel,
} from '../prisma-generated';

export function toDomainGenerationJobStatus(
  status: PrismaGenerationJobStatus
): GenerationJobStatus {
  switch (status) {
    case PrismaGenerationJobStatus.PENDING:
      return 'pending';
    case PrismaGenerationJobStatus.PROCESSING:
      return 'processing';
    case PrismaGenerationJobStatus.COMPLETED:
      return 'completed';
    case PrismaGenerationJobStatus.COMPLETED_WITH_REVIEW:
      return 'completed_with_review';
    case PrismaGenerationJobStatus.FAILED:
      return 'failed';
  }
}

export function toPrismaGenerationJobStatus(
  status: GenerationJobStatus
): PrismaGenerationJobStatus {
  switch (status) {
    case 'pending':
      return PrismaGenerationJobStatus.PENDING;
    case 'processing':
      return PrismaGenerationJobStatus.PROCESSING;
    case 'completed':
      return PrismaGenerationJobStatus.COMPLETED;
    case 'completed_with_review':
      return PrismaGenerationJobStatus.COMPLETED_WITH_REVIEW;
    case 'failed':
      return PrismaGenerationJobStatus.FAILED;
  }
}

export function toDomainSongReference(record: SongReferenceModel): SongReference {
  return {
    id: record.id,
    sourceUrl: record.sourceUrl,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function toDomainGenerationJob(record: GenerationJobModel): GenerationJob {
  return {
    id: record.id,
    songReferenceId: record.songReferenceId,
    status: toDomainGenerationJobStatus(record.status),
    failureReason: record.failureReason,
    completedAt: record.completedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function toDomainGenerationResult(
  record: GenerationResultModel
): GenerationResult {
  return {
    id: record.id,
    generationJobId: record.generationJobId,
    content: record.content,
    metadata: {
      title: record.title,
      artist: record.artist,
      key: record.key,
      capo: record.capo,
    },
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function toSongReferenceCreateInput(
  input: CreateSongReferenceInput
): Prisma.SongReferenceCreateInput {
  return {
    sourceUrl: input.sourceUrl,
  };
}

export function toGenerationJobCreateInput(
  input: CreateGenerationJobInput
): Prisma.GenerationJobUncheckedCreateInput {
  return {
    songReferenceId: input.songReferenceId,
    status: toPrismaGenerationJobStatus(input.status ?? 'pending'),
    failureReason: input.failureReason ?? null,
    completedAt: input.completedAt ?? null,
  };
}

export function toGenerationJobStatusUpdateInput(
  input: UpdateGenerationJobStatusInput
): Prisma.GenerationJobUpdateInput {
  const data: Prisma.GenerationJobUpdateInput = {
    status: toPrismaGenerationJobStatus(input.status),
  };

  if ('failureReason' in input) {
    data.failureReason = input.failureReason ?? null;
  } else if (input.status !== 'failed') {
    data.failureReason = null;
  }

  if ('completedAt' in input) {
    data.completedAt = input.completedAt ?? null;
  } else if (input.status === 'pending' || input.status === 'processing') {
    data.completedAt = null;
  }

  return data;
}

export function toGenerationResultCreateInput(
  input: UpsertGenerationResultInput
): Prisma.GenerationResultUncheckedCreateInput {
  return {
    generationJobId: input.generationJobId,
    content: input.content,
    title: input.metadata.title,
    artist: input.metadata.artist,
    key: input.metadata.key,
    capo: input.metadata.capo,
  };
}

export function toGenerationResultUpdateInput(
  input: UpsertGenerationResultInput
): Prisma.GenerationResultUpdateInput {
  return {
    content: input.content,
    title: input.metadata.title,
    artist: input.metadata.artist,
    key: input.metadata.key,
    capo: input.metadata.capo,
  };
}

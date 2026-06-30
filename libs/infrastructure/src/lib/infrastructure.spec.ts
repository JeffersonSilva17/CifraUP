import { PrismaGenerationJobStatus } from './persistence/prisma/prisma-generated';
import {
  toDomainGenerationJobStatus,
  toGenerationJobStatusUpdateInput,
  toPrismaGenerationJobStatus,
} from './persistence/prisma/mappers/prisma-generation.mapper';

describe('infrastructure', () => {
  it('should translate Prisma job status values into domain status values', () => {
    expect(
      toDomainGenerationJobStatus(
        PrismaGenerationJobStatus.COMPLETED_WITH_REVIEW
      )
    ).toBe('completed_with_review');
  });

  it('should translate domain job status values into Prisma job status values', () => {
    expect(toPrismaGenerationJobStatus('failed')).toBe(
      PrismaGenerationJobStatus.FAILED
    );
  });

  it('should clear stale failureReason when leaving failed status', () => {
    expect(
      toGenerationJobStatusUpdateInput({
        id: 'job-1',
        status: 'completed',
      })
    ).toEqual({
      status: PrismaGenerationJobStatus.COMPLETED,
      failureReason: null,
    });
  });

  it('should clear completedAt when returning to pending', () => {
    expect(
      toGenerationJobStatusUpdateInput({
        id: 'job-1',
        status: 'pending',
      })
    ).toEqual({
      status: PrismaGenerationJobStatus.PENDING,
      failureReason: null,
      completedAt: null,
    });
  });
});

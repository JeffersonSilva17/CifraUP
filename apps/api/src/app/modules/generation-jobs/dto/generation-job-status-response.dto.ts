import { ApiProperty } from '@nestjs/swagger';
import type { GenerationJobStatusResponse } from '@cifraup/contracts';
import { confidenceStates } from '@cifraup/contracts';
import { GenerationResultPayloadDto } from './generation-result-payload.dto';

export class GenerationJobStatusResponseDto implements GenerationJobStatusResponse {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  jobId!: string;

  @ApiProperty({
    example: 'processing',
    enum: ['pending', 'processing', 'completed', 'completed_with_review', 'failed'],
  })
  status!: GenerationJobStatusResponse['status'];

  @ApiProperty({
    example: 'chordReadyWithReview',
    enum: confidenceStates,
    nullable: true,
  })
  confidenceState!: GenerationJobStatusResponse['confidenceState'];

  @ApiProperty({ example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' })
  sourceUrl!: string;

  @ApiProperty({ example: null, nullable: true })
  failureReason!: string | null;

  @ApiProperty({ type: GenerationResultPayloadDto, nullable: true })
  result!: GenerationResultPayloadDto | null;

  @ApiProperty({ example: '2026-06-17T12:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-06-17T12:00:05.000Z' })
  updatedAt!: string;

  @ApiProperty({ example: null, nullable: true })
  completedAt!: string | null;
}
import { ApiProperty } from '@nestjs/swagger';
import type { CreateGenerationJobResponse } from '@cifraup/contracts';

export class CreateGenerationJobResponseDto implements CreateGenerationJobResponse {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  jobId!: string;

  @ApiProperty({
    example: 'pending',
    enum: ['pending', 'processing', 'completed', 'completed_with_review', 'failed'],
  })
  status!: CreateGenerationJobResponse['status'];
}
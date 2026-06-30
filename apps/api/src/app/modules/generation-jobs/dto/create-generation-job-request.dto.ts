import { ApiProperty } from '@nestjs/swagger';
import type { CreateGenerationJobRequest } from '@cifraup/contracts';

export class CreateGenerationJobRequestDto implements CreateGenerationJobRequest {
  @ApiProperty({
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    description: 'URL de origem do YouTube usada para iniciar a geracao',
  })
  sourceUrl!: string;
}
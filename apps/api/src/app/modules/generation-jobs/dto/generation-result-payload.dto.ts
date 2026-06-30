import { ApiProperty } from '@nestjs/swagger';
import type { GenerationResultPayload } from '@cifraup/contracts';

class GenerationResultMetadataDto {
  @ApiProperty({ example: 'Wonderwall', nullable: true })
  title!: string | null;

  @ApiProperty({ example: 'Oasis', nullable: true })
  artist!: string | null;

  @ApiProperty({ example: 'G', nullable: true })
  key!: string | null;

  @ApiProperty({ example: 2, nullable: true })
  capo!: number | null;
}

export class GenerationResultPayloadDto implements GenerationResultPayload {
  @ApiProperty({
    example: '[C] [G] [Am] [F]\nWhen I find myself in times of trouble',
  })
  content!: string;

  @ApiProperty({ type: GenerationResultMetadataDto })
  metadata!: GenerationResultMetadataDto;
}

import { ApiProperty } from '@nestjs/swagger';
import { CreateGenerationJobResponseDto } from './create-generation-job-response.dto';
import { GenerationJobStatusResponseDto } from './generation-job-status-response.dto';

export class ApiErrorBodyDto {
  @ApiProperty({ example: 'validation_error' })
  code!: string;

  @ApiProperty({ example: 'sourceUrl must be a valid URL' })
  message!: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({ type: ApiErrorBodyDto })
  error!: ApiErrorBodyDto;
}

export class CreateGenerationJobSuccessResponseDto {
  @ApiProperty({ type: CreateGenerationJobResponseDto })
  data!: CreateGenerationJobResponseDto;
}

export class GenerationJobStatusSuccessResponseDto {
  @ApiProperty({ type: GenerationJobStatusResponseDto })
  data!: GenerationJobStatusResponseDto;
}
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateGenerationJobUseCase,
  GenerationJobNotFoundError,
  GenerationJobPersistenceError,
  GenerationJobStatusLookupError,
  GetGenerationJobStatusUseCase,
  InvalidSourceUrlError,
  InvalidGenerationJobIdError,
} from '@cifraup/application';
import type { ApiSuccessResponse } from '@cifraup/contracts';
import type { CreateGenerationJobResponse } from '@cifraup/contracts';
import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import { ApiErrorResponseDto } from './dto/api-envelope.dto';
import {
  CreateGenerationJobSuccessResponseDto,
  GenerationJobStatusSuccessResponseDto,
} from './dto/api-envelope.dto';
import { CreateGenerationJobRequestDto } from './dto/create-generation-job-request.dto';

@ApiTags('generation-jobs')
@Controller('generation-jobs')
export class GenerationJobsController {
  constructor(
    private readonly createGenerationJobUseCase: CreateGenerationJobUseCase,
    private readonly getGenerationJobStatusUseCase: GetGenerationJobStatusUseCase
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Iniciar geracao a partir de uma URL de origem',
    description:
      'Recebe a URL do YouTube, valida o formato suportado, persiste a referencia minima da origem e cria um GenerationJob inicial em estado pending.',
  })
  @ApiResponse({
    status: 400,
    type: ApiErrorResponseDto,
    description: 'URL de origem invalida ou nao suportada',
  })
  @ApiResponse({
    status: 201,
    type: CreateGenerationJobSuccessResponseDto,
    description: 'Generation job criado com sucesso',
  })
  async submitGenerationJob(
    @Body() body: CreateGenerationJobRequestDto
  ): Promise<ApiSuccessResponse<CreateGenerationJobResponse>> {
    try {
      return {
        data: await this.createGenerationJobUseCase.execute(body?.sourceUrl),
      };
    } catch (error) {
      if (error instanceof InvalidSourceUrlError) {
        throw new BadRequestException({
          message: error.message,
          details: { sourceUrl: 'must be a valid YouTube URL' },
        });
      }

      if (error instanceof GenerationJobPersistenceError) {
        throw new InternalServerErrorException(
          'Generation job could not be created'
        );
      }

      throw error;
    }
  }

  @Get(':jobId')
  @ApiOperation({
    summary: 'Consultar status do GenerationJob',
    description:
      'Retorna o estado atual do job e os campos base do contrato de polling do frontend.',
  })
  @ApiResponse({
    status: 200,
    type: GenerationJobStatusSuccessResponseDto,
    description: 'Status atual do generation job',
  })
  @ApiResponse({
    status: 400,
    type: ApiErrorResponseDto,
    description: 'jobId invalido',
  })
  @ApiResponse({
    status: 404,
    type: ApiErrorResponseDto,
    description: 'Generation job nao encontrado',
  })
  async getGenerationJobStatus(
    @Param('jobId') jobId: string
  ): Promise<ApiSuccessResponse<GenerationJobStatusResponse>> {
    try {
      return {
        data: await this.getGenerationJobStatusUseCase.execute(jobId),
      };
    } catch (error) {
      if (error instanceof InvalidGenerationJobIdError) {
        throw new BadRequestException({
          message: error.message,
          details: { jobId: 'must be a valid UUID' },
        });
      }

      if (error instanceof GenerationJobNotFoundError) {
        throw new NotFoundException(error.message);
      }

      if (error instanceof GenerationJobStatusLookupError) {
        throw new InternalServerErrorException(
          'Generation job status could not be retrieved'
        );
      }

      throw error;
    }
  }
}

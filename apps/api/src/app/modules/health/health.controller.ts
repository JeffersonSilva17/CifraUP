import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { HealthResponse } from '@cifraup/contracts';

import { HealthResponseDto } from './health-response.dto';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Verificar disponibilidade da API' })
  @ApiOkResponse({ type: HealthResponseDto })
  getHealth(): HealthResponse {
    return {
      data: {
        status: 'ok',
      },
    };
  }
}
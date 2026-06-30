import { ApiProperty } from '@nestjs/swagger';

class HealthDataDto {
  @ApiProperty({ example: 'ok' })
  status!: 'ok';
}

export class HealthResponseDto {
  @ApiProperty({ type: HealthDataDto })
  data!: HealthDataDto;
}
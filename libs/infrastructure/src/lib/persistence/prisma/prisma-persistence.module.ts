import { Module, type Provider } from '@nestjs/common';
import {
  generationJobRepositoryToken,
  generationResultRepositoryToken,
  songReferenceRepositoryToken,
} from '@cifraup/application';

import { PrismaService } from './prisma.service';
import { PrismaGenerationJobRepository } from './repositories/prisma-generation-job.repository';
import { PrismaGenerationResultRepository } from './repositories/prisma-generation-result.repository';
import { PrismaSongReferenceRepository } from './repositories/prisma-song-reference.repository';

const repositoryProviders: Provider[] = [
  {
    provide: songReferenceRepositoryToken,
    useClass: PrismaSongReferenceRepository,
  },
  {
    provide: generationJobRepositoryToken,
    useClass: PrismaGenerationJobRepository,
  },
  {
    provide: generationResultRepositoryToken,
    useClass: PrismaGenerationResultRepository,
  },
];

@Module({
  providers: [PrismaService, ...repositoryProviders],
  exports: [PrismaService, ...repositoryProviders],
})
export class PrismaPersistenceModule {}

import { Injectable } from '@nestjs/common';
import type {
  CreateSongReferenceInput,
  SongReference,
  SongReferenceRepository,
} from '@cifraup/domain';

import {
  toDomainSongReference,
  toSongReferenceCreateInput,
} from '../mappers/prisma-generation.mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaSongReferenceRepository implements SongReferenceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateSongReferenceInput): Promise<SongReference> {
    const record = await this.prisma.songReference.create({
      data: toSongReferenceCreateInput(input),
    });

    return toDomainSongReference(record);
  }

  async findById(id: string): Promise<SongReference | null> {
    const record = await this.prisma.songReference.findUnique({
      where: { id },
    });

    return record ? toDomainSongReference(record) : null;
  }

  async findBySourceUrl(sourceUrl: string): Promise<SongReference | null> {
    const record = await this.prisma.songReference.findUnique({
      where: { sourceUrl },
    });

    return record ? toDomainSongReference(record) : null;
  }
}

import type {
  CreateSongReferenceInput,
  SongReference,
} from './song-reference';

export interface SongReferenceRepository {
  create(input: CreateSongReferenceInput): Promise<SongReference>;
  findById(id: string): Promise<SongReference | null>;
  findBySourceUrl(sourceUrl: string): Promise<SongReference | null>;
}

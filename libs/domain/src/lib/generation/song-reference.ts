export interface SongReference {
  id: string;
  sourceUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSongReferenceInput {
  sourceUrl: string;
}

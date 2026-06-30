export interface GenerationResultMetadata {
  title: string | null;
  artist: string | null;
  key: string | null;
  capo: number | null;
}

export interface GenerationResult {
  id: string;
  generationJobId: string;
  content: string;
  metadata: GenerationResultMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpsertGenerationResultInput {
  generationJobId: string;
  content: string;
  metadata: GenerationResultMetadata;
}

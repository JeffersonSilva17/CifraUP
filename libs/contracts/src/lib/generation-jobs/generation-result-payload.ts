export type GenerationResultPayload = {
  content: string;
  metadata: {
    title: string | null;
    artist: string | null;
    key: string | null;
    capo: number | null;
  };
};

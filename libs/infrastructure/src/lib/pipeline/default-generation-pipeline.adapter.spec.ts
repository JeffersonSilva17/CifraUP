import { DefaultGenerationPipelineAdapter } from './default-generation-pipeline.adapter';

describe('DefaultGenerationPipelineAdapter', () => {
  it('should build a deterministic result with explicit metadata when hints are present', async () => {
    const adapter = new DefaultGenerationPipelineAdapter();

    await expect(
      adapter.generateInitialChordSheet({
        jobId: 'job-1',
        sourceUrl:
          'https://www.youtube.com/watch?v=dQw4w9WgXcQ&title=Wonderwall&artist=Oasis&key=G&capo=2',
      })
    ).resolves.toEqual({
      content: expect.stringContaining('Wonderwall'),
      metadata: {
        title: 'Wonderwall',
        artist: 'Oasis',
        key: 'G',
        capo: 2,
      },
      reviewRequired: false,
    });
  });

  it('should flag the result for review when metadata is still ambiguous', async () => {
    const adapter = new DefaultGenerationPipelineAdapter();

    await expect(
      adapter.generateInitialChordSheet({
        jobId: 'job-2',
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      })
    ).resolves.toMatchObject({
      metadata: {
        title: 'Titulo a confirmar',
        artist: null,
      },
      reviewRequired: true,
    });
  });

  it('should ignore unsupported key hints and keep metadata aligned with the generated progression', async () => {
    const adapter = new DefaultGenerationPipelineAdapter();

    await expect(
      adapter.generateInitialChordSheet({
        jobId: 'job-unsupported-key',
        sourceUrl:
          'https://www.youtube.com/watch?v=dQw4w9WgXcQ&title=Wonderwall&artist=Oasis&key=F%23',
      })
    ).resolves.toMatchObject({
      metadata: {
        key: 'D',
      },
      content: expect.stringContaining('[D]'),
    });
  });

  it('should surface a deterministic failure when the URL requests fail mode', async () => {
    const adapter = new DefaultGenerationPipelineAdapter();

    await expect(
      adapter.generateInitialChordSheet({
        jobId: 'job-3',
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&mode=fail',
      })
    ).rejects.toThrow('pipeline unavailable');
  });
});

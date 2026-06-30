import {
  generationJobRepositoryToken,
  generationResultRepositoryToken,
  songReferenceRepositoryToken,
} from './generation/repository-tokens';

describe('application', () => {
  it('should expose unique repository tokens for infrastructure wiring', () => {
    expect(typeof songReferenceRepositoryToken).toBe('symbol');
    expect(typeof generationJobRepositoryToken).toBe('symbol');
    expect(typeof generationResultRepositoryToken).toBe('symbol');
    expect(songReferenceRepositoryToken).not.toBe(generationJobRepositoryToken);
    expect(generationJobRepositoryToken).not.toBe(generationResultRepositoryToken);
  });
});

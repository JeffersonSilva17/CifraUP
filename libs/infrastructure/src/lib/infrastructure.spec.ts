import { infrastructureBoundary } from './infrastructure';

describe('infrastructure', () => {
  it('should expose the infrastructure boundary marker', () => {
    expect(infrastructureBoundary).toEqual('infrastructure');
  });
});

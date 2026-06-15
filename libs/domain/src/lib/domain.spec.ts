import { domainBoundary } from './domain';

describe('domain', () => {
  it('should expose the domain boundary marker', () => {
    expect(domainBoundary).toEqual('domain');
  });
});

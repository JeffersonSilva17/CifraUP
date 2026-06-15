import { applicationBoundary } from './application';

describe('application', () => {
  it('should expose the application boundary marker', () => {
    expect(applicationBoundary).toEqual('application');
  });
});

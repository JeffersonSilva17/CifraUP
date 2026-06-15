import { contracts } from './contracts';

describe('contracts', () => {
  it('should expose the contracts marker', () => {
    expect(contracts).toEqual('contracts');
  });
});

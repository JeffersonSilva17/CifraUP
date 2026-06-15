import { render } from '@testing-library/react';
import App from './app';

describe('App', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<App />);
    expect(baseElement).toBeTruthy();
  });

  it('should render the bootstrap headline', () => {
    const { getByRole } = render(<App />);

    expect(
      getByRole('heading', {
        name: /Fundacao do fluxo principal pronta para evolucao/i,
      })
    ).toBeTruthy();
  });
});

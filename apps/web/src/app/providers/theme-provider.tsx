import { PropsWithChildren } from 'react';

export function ThemeProvider({ children }: PropsWithChildren) {
  return <div data-theme="light">{children}</div>;
}

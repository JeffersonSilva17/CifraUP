import { PropsWithChildren } from 'react';

type PageContainerProps = PropsWithChildren<{
  eyebrow: string;
  title: string;
  description: string;
}>;

export function PageContainer({
  children,
  description,
  eyebrow,
  title,
}: PageContainerProps) {
  return (
    <main className="page-container">
      <header className="hero">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="hero-copy">{description}</p>
      </header>
      {children}
    </main>
  );
}

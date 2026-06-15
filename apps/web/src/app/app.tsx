import { UrlIntakeCard } from '../features/url-intake/url-intake-card';
import { AppShell } from './layout/app-shell';
import { PageContainer } from './layout/page-container';
import { ThemeProvider } from './providers/theme-provider';

export function App() {
  return (
    <ThemeProvider>
      <AppShell>
        <PageContainer
          eyebrow="CifraUP"
          title="Fundacao do fluxo principal pronta para evolucao"
          description="Workspace Nx, fronteiras arquiteturais e apps base inicializados para o MVP."
        >
          <UrlIntakeCard />
        </PageContainer>
      </AppShell>
    </ThemeProvider>
  );
}

export default App;

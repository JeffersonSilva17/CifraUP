import { AppShell } from './layout/app-shell';
import { AppRouter } from './router';
import { RouterProvider } from './providers/router-provider';
import { ThemeProvider } from './providers/theme-provider';

export function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <AppShell>
          <AppRouter />
        </AppShell>
      </RouterProvider>
    </ThemeProvider>
  );
}

export default App;

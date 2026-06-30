import { EditorRoute } from './routes/editor.route';
import { HomeRoute } from './routes/home.route';
import { useRouter } from '../providers/router-provider';

export function AppRouter() {
  const { location } = useRouter();

  switch (location.pathname) {
    case '/editor':
      return <EditorRoute />;
    case '/':
    default:
      return <HomeRoute />;
  }
}

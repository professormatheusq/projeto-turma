import { useAuth } from './contexts/AuthContext';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  const { user } = useAuth();
  return user ? <DashboardPage /> : <LoginPage />;
}

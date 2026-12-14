import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import AppShell from './components/AppShell';
import LoginPage from './pages/LoginPage';
import PlaceholderPage from './pages/PlaceholderPage';

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.homePath || '/login'} replace />;
  }
  return children;
}

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user.homePath || '/dashboard'} replace />;
}

export default function App() {
  return (
    <DataProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<HomeRedirect />} />

        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['manager', 'cashier']}>
                <PlaceholderPage title="Dashboard" description="Dashboard KPIs and charts coming in Step 2." />
              </ProtectedRoute>
            }
          />
          <Route
            path="/members"
            element={
              <ProtectedRoute allowedRoles={['manager', 'cashier']}>
                <PlaceholderPage title="Members" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/savings"
            element={
              <ProtectedRoute allowedRoles={['manager', 'cashier']}>
                <PlaceholderPage title="Savings Accounts" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reconciliation"
            element={
              <ProtectedRoute allowedRoles={['cashier']}>
                <PlaceholderPage title="Collection Reconciliation" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/loans"
            element={
              <ProtectedRoute allowedRoles={['manager', 'cashier']}>
                <PlaceholderPage title="Loans" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['manager', 'cashier']}>
                <PlaceholderPage title="Reports" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <PlaceholderPage title="Cooperative Settings" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/collection"
            element={
              <ProtectedRoute allowedRoles={['collector']}>
                <PlaceholderPage title="Daily Collection" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-members"
            element={
              <ProtectedRoute allowedRoles={['collector']}>
                <PlaceholderPage title="My Members" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal"
            element={
              <ProtectedRoute allowedRoles={['member']}>
                <PlaceholderPage title="Member Portal" />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </DataProvider>
  );
}

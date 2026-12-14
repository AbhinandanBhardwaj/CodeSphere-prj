import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { LoginPage, SignupPage } from './pages/AuthPages';
import Analytics from './pages/Analytics';
import Bookmarks from './pages/Bookmarks';
import Dashboard from './pages/Dashboard';
import Platforms from './pages/Platforms';
import Problems from './pages/Problems';
import Profile from './pages/Profile';
import Progress from './pages/Progress';

/**
 * Redirects visitors from `/` or unknown URLs to the dashboard if logged in,
 * or to the login page otherwise.
 */
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="screen-loader">
        <span className="loader-orbit" />
        Loading CodeSphere…
      </div>
    );
  }

  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

/**
 * Top-level route table separating public auth routes from protected workspace pages.
 */
export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Protected routes: require an active Express session */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/platforms" element={<Platforms />} />
          <Route path="/problems" element={<Problems />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Fallback for any unmatched path */}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

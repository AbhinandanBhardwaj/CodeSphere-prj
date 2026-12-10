import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { LoginPage, SignupPage } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Platforms from './pages/Platforms';
import Problems from './pages/Problems';
import Profile from './pages/Profile';
import Progress from './pages/Progress';
import Bookmarks from './pages/Bookmarks';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loader"><span className="loader-orbit"/>Loading CodeSphere…</div>;
  return <Navigate to={user ? '/dashboard' : '/login'} replace/>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<HomeRedirect/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/signup" element={<SignupPage/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route element={<AppLayout/>}>
        <Route path="/dashboard" element={<Dashboard/>}/>
        <Route path="/platforms" element={<Platforms/>}/>
        <Route path="/problems" element={<Problems/>}/>
        <Route path="/progress" element={<Progress/>}/>
        <Route path="/bookmarks" element={<Bookmarks/>}/>
        <Route path="/profile" element={<Profile/>}/>
      </Route>
    </Route>
    <Route path="*" element={<HomeRedirect/>}/>
  </Routes>;
}

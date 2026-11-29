import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageSkeleton } from './LoadingSkeleton.jsx';

export default function ProtectedRoute({ roles }) {
  const { user, profile, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (!isConfigured) return <Navigate to="/setup" replace />;
  if (loading) return <div className="p-6"><PageSkeleton /></div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!profile) return <div className="p-6 text-sm text-slate-600">Loading profile...</div>;
  if (roles && !roles.includes(profile.role)) return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
}

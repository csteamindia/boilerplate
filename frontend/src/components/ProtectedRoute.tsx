import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

/**
 * Route guard component that redirects unauthenticated users to the login page.
 */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '60vh',
          gap: '1rem',
          color: 'var(--text-secondary)',
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255, 255, 255, 0.05)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
        <span>Verifying secure session...</span>
      </div>
    );
  }

  if (!user) {
    // Redirect to /login and preserve state to allow returning to the page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

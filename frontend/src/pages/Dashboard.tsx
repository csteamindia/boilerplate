import { useAuth } from '../context/AuthContext.js';

export default function Dashboard() {
  const { user } = useAuth();
  const token = localStorage.getItem('token');

  // Helper to extract user name initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  // Helper to format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Just now';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Decodes JWT payload (non-verified, just for visualization in boilerplate)
  const getDecodedToken = () => {
    if (!token) return null;
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return { error: 'Failed to decode payload' };
    }
  };

  const decoded = getDecodedToken();

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800 }}>User Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Securely authenticated area for logged-in accounts.
        </p>
      </div>

      <div className="dashboard-grid">
        {/* Profile Card */}
        <div className="glass-card user-profile-card">
          <div className="user-avatar">{user ? getInitials(user.name) : 'U'}</div>
          <h2 className="user-name">{user?.name}</h2>
          <p className="user-email">{user?.email}</p>

          <div className="profile-meta-list">
            <div className="profile-meta-item">
              <span className="profile-meta-label">User ID</span>
              <span className="profile-meta-value">#{user?.id}</span>
            </div>
            <div className="profile-meta-item">
              <span className="profile-meta-label">Account Role</span>
              <span className="profile-meta-value" style={{ color: 'var(--accent)' }}>
                Developer
              </span>
            </div>
            <div className="profile-meta-item">
              <span className="profile-meta-label">Member Since</span>
              <span className="profile-meta-value">{formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Technical Overview panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Authentication Status
            </h3>
            <div className="alert alert-success" style={{ margin: 0 }}>
              <span>🛡️</span> Secure session active. API endpoints are fully authorized.
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
              JWT Token Payload
            </h4>
            <div
              style={{
                background: 'rgba(0, 0, 0, 0.4)',
                borderRadius: 'var(--radius-sm)',
                padding: '1.2rem',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                border: '1px solid var(--border-color)',
                overflowX: 'auto',
              }}
            >
              {decoded ? (
                <pre style={{ margin: 0, color: 'var(--accent)' }}>
                  {JSON.stringify(decoded, null, 2)}
                </pre>
              ) : (
                <span style={{ color: 'var(--text-muted)' }}>No token present.</span>
              )}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
              Boilerplate Architecture Check
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.95rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent)' }}>✓</span> SQLite Persistent Storage (backend)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent)' }}>✓</span> Express Node-TS Server with CORS/Helmet (backend)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent)' }}>✓</span> Axios Request Interceptor for Bearer Header (frontend)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent)' }}>✓</span> Global Auth Context State Provider (frontend)
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

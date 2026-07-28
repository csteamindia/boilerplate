import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="hero">
      <div className="hero-badge">Boilerplate V1.0.0 Ready</div>
      <h1 className="hero-title">
        Build Faster with a <span className="gradient-text">Premium Fullstack</span> Boilerplate
      </h1>
      <p className="hero-subtitle">
        A clean, robust, and beautiful starting point for your next web application. 
        Powered by Express, TypeScript, SQLite, and React with Vite.
      </p>
      
      <div className="hero-actions">
        {user ? (
          <Link to="/dashboard" className="btn btn-primary">
            Go to Dashboard <span>→</span>
          </Link>
        ) : (
          <>
            <Link to="/register" className="btn btn-primary">
              Get Started <span>→</span>
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign In
            </Link>
          </>
        )}
      </div>

      <div className="features-grid">
        <div className="glass-card feature-card">
          <div className="feature-icon">⚡</div>
          <h3 className="feature-title">Vite & React 18</h3>
          <p className="feature-desc">
            Instantly scaffolded with Vite and React for ultra-fast Hot Module Replacement (HMR) 
            and a fluid developer experience.
          </p>
        </div>

        <div className="glass-card feature-card">
          <div className="feature-icon">🛡️</div>
          <h3 className="feature-title">Secure JWT Auth</h3>
          <p className="feature-desc">
            Robust authentication system utilizing JSON Web Tokens (JWT), Axios interceptors, 
            and a secure client-side React Context.
          </p>
        </div>

        <div className="glass-card feature-card">
          <div className="feature-icon">📦</div>
          <h3 className="feature-title">SQLite Database</h3>
          <p className="feature-desc">
            Pre-configured local relational database requiring zero external services or configurations. 
            Runs immediately.
          </p>
        </div>
      </div>
    </div>
  );
}

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Products from './pages/Products';
import UserManagement from './pages/UserManagement';

/**
 * Main application component that sets up the Router, Auth Context Provider,
 * global layout elements, navigation header, and route guards.
 */
export default function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Background glowing ambient orbs */}
        <div className="bg-glow-orbs">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
        </div>

        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <Chat />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products"
                element={
                  <ProtectedRoute>
                    <Products />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          <footer className="footer">
            <p>&copy; {new Date().getFullYear()} Antigravity Boilerplate. All rights reserved.</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

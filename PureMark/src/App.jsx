import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded page components — reduces initial bundle by ~60%
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Verification = lazy(() => import('./pages/Verification'));
const Transparency = lazy(() => import('./pages/Transparency'));
const TrackProduct = lazy(() => import('./pages/TrackProduct'));
const History = lazy(() => import('./pages/History'));
const Profile = lazy(() => import('./pages/Profile'));
const About = lazy(() => import('./pages/About'));
const HowItWorks = lazy(() => import('./pages/HowItWorks'));
const GenerateQR = lazy(() => import('./pages/GenerateQR'));
const Admin = lazy(() => import('./pages/Admin'));

// Loading fallback displayed while lazy chunks are being fetched
function PageLoader() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid rgba(138, 92, 246, 0.2)',
        borderTop: '3px solid #8a5cf6',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// 404 page for unmatched routes
function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem' }}>
      <h1 style={{ fontSize: '4rem', color: '#8a5cf6', marginBottom: '1rem' }}>404</h1>
      <p style={{ fontSize: '1.2rem', color: '#94a3b8', marginBottom: '2rem' }}>Page not found</p>
      <Link to="/" style={{ color: '#8a5cf6', textDecoration: 'underline' }}>Go Home</Link>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                {/* Protected Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/generate-qr" element={<ProtectedRoute requiredRole="Manufacturer"><GenerateQR /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute requiredRole="Manufacturer"><Admin /></ProtectedRoute>} />
                
                {/* Public/Unprotected Routes */}
                <Route path="/verify" element={<Verification />} />
                <Route path="/transparency" element={<Transparency />} />
                <Route path="/track" element={<TrackProduct />} />
                <Route path="/about" element={<About />} />
                <Route path="/how-it-works" element={<HowItWorks />} />

                {/* Catch-all 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

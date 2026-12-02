import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDashboard from './components/AdminDashboard';
import LandingPage from './components/LandingPage';
import WhatsAppInterface from './components/WhatsAppInterface';
import RadarDatabase from './components/RadarDatabase';
import RadarMapView from './components/RadarMapView';
import EmitterClassifier from './components/EmitterClassifier';
import FloatingChatbot from './components/FloatingChatbot';
import MissionSimulator from './components/MissionSimulator';

const PrivateRoute = ({ children, roleRequired }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const location = useLocation();

  if (!token) return <Navigate to="/login" />;
  if (roleRequired && role !== roleRequired) return <Navigate to="/login" />;
  
  const showChatbot = location.pathname !== '/chat';
  
  return (
    <>
      {children}
      {showChatbot && <FloatingChatbot />}
    </>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route 
          path="/chat" 
          element={
            <PrivateRoute>
              <WhatsAppInterface />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <PrivateRoute roleRequired="ADMIN">
              <AdminDashboard />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/radars" 
          element={
            <PrivateRoute>
              <RadarDatabase />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/radar-map" 
          element={
            <PrivateRoute>
              <RadarMapView />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/classify-emitter" 
          element={
            <PrivateRoute>
              <EmitterClassifier />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/mission-simulator" 
          element={
            <PrivateRoute>
              <MissionSimulator />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <PrivateRoute>
              <div className="auth-container">
                <div className="panel auth-panel" style={{ textAlign: 'center' }}>
                  <h1 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>SYSTEM ACCESS GRANTED</h1>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '10px' }}>OPERATOR LOGGED IN SUCCESSFULLY</p>
                  <p style={{ color: 'var(--text-primary)', marginBottom: '30px', fontFamily: 'var(--font-mono)' }}>
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <Link to="/chat" className="btn-transmit" style={{ textDecoration: 'none', display: 'block' }}>
                       INITIALIZE SIGNAL CHAT
                    </Link>
                    <Link to="/radars" className="btn-transmit" style={{ textDecoration: 'none', display: 'block', background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)' }}>
                      ACCESS RADAR DATABASE
                    </Link>
                    <Link to="/radar-map" className="btn-transmit" style={{ textDecoration: 'none', display: 'block', background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)' }}>
                      TACTICAL MAP VIEW
                    </Link>
                    <Link to="/classify-emitter" className="btn-transmit" style={{ textDecoration: 'none', display: 'block', background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)' }}>
                      EMITTER CLASSIFIER (AI)
                    </Link>
                    <Link to="/mission-simulator" className="btn-transmit" style={{ textDecoration: 'none', display: 'block', background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)' }}>
                      MISSION SIMULATOR (AI)
                    </Link>
                    <button 
                      className="btn-transmit" 
                      onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
                      style={{ border: '1px solid var(--alert-color)', color: 'var(--alert-color)', background: 'transparent' }}
                    >
                      DISCONNECT
                    </button>
                  </div>
                </div>
              </div>
            </PrivateRoute>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
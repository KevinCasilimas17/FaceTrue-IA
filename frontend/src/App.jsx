import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import KYCFlow from './pages/KYCFlow';
import AdminDashboard from './pages/AdminDashboard';
import { Shield } from 'lucide-react';

function App() {
  return (
    <Router>
      <nav className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield color="var(--accent-color)" size={28} />
          <h2 style={{ margin: 0 }}><span className="text-gradient">FaceTrust</span>-IA</h2>
        </div>
        <div className="nav-links">
          <Link to="/">Inicio</Link>
          <Link to="/kyc">Verificación KYC</Link>
          <Link to="/admin">Dashboard</Link>
        </div>
      </nav>
      
      <main className="page-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kyc/*" element={<KYCFlow />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;

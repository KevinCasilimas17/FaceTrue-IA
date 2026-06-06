import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, UserCheck, Activity } from 'lucide-react';

export default function Home() {
  return (
    <div style={{ textAlign: 'center', marginTop: '4rem' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
        Identidad Digital <span className="text-gradient">Segura y Confiable</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        Sistema avanzado de KYC con biometría facial, detección de vida en tiempo real y prevención de fraude por IA.
      </p>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '4rem' }}>
        <Link to="/kyc">
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
            <UserCheck size={20} />
            Iniciar Verificación
          </button>
        </Link>
        <Link to="/admin">
          <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
            <Activity size={20} />
            Panel de Control
          </button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left' }}>
          <ShieldCheck color="var(--success)" size={40} style={{ marginBottom: '1rem' }} />
          <h3>Anti-Spoofing</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Detección de pantallas y ataques de presentación usando análisis de texturas y liveness pasivo.</p>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left' }}>
          <UserCheck color="var(--accent-color)" size={40} style={{ marginBottom: '1rem' }} />
          <h3>Face Match 1:1</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Comparación precisa del rostro del usuario contra la fotografía del documento de identidad.</p>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left' }}>
          <Activity color="var(--warning)" size={40} style={{ marginBottom: '1rem' }} />
          <h3>Liveness Activo</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Detección de parpadeos y sonrisas en tiempo real directamente en el navegador.</p>
        </div>
      </div>
    </div>
  );
}

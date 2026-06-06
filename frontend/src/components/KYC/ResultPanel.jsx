import React from 'react';
import { CheckCircle, XCircle, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ResultPanel({ result }) {
  if (!result) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 0' }}>
        <div className="spinner" style={{ margin: '0 auto 2rem auto', width: '50px', height: '50px', border: '5px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--accent-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <h3>Procesando verificación biométrica...</h3>
        <p style={{ color: 'var(--text-secondary)' }}>Estamos comparando tu rostro con el documento y validando con IA anti-fraude.</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '2rem 0' }}>
      {result.success ? (
        <>
          <CheckCircle color="var(--success)" size={80} style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: 'var(--success)' }}>¡Verificación Exitosa!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.1rem' }}>
            Tu identidad ha sido confirmada y registrada en el sistema de manera segura.
          </p>
        </>
      ) : (
        <>
          <XCircle color="var(--danger)" size={80} style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: 'var(--danger)' }}>Verificación Fallida</h2>
          <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '8px', display: 'inline-block', marginBottom: '2rem' }}>
            <p style={{ margin: 0, fontWeight: 'bold' }}>Motivo: {result.message}</p>
          </div>
        </>
      )}

      <div>
        <Link to="/">
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 auto' }}>
            <Home size={20} />
            Volver al Inicio
          </button>
        </Link>
      </div>
    </div>
  );
}

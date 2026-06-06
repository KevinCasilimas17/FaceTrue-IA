import React, { useState, useEffect } from 'react';
import { Users, AlertTriangle, Activity, Database } from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({ total_users: 0, verified_users: 0, total_logs: 0, blacklist_count: 0 });
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // Simulando carga de datos desde el backend
    // En producción: fetch('http://localhost:8000/api/v1/admin/metrics')
    setTimeout(() => {
      setMetrics({
        total_users: 142,
        verified_users: 120,
        total_logs: 350,
        blacklist_count: 5
      });
      setLogs([
        { id: 1, user_id: 142, action: 'SUCCESS', details: 'KYC Completed', created_at: new Date().toISOString() },
        { id: 2, user_id: null, action: 'FACE_MATCH_FAILED', details: 'Distance: 0.85', created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 3, user_id: null, action: 'LIVENESS_FAILED', details: 'Spoofing Score: 12.4', created_at: new Date(Date.now() - 7200000).toISOString() },
      ]);
    }, 1000);
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Panel de Control (Admin)</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px' }}>
            <Users color="var(--accent-color)" size={32} />
          </div>
          <div>
            <h4 style={{ margin: 0, color: 'var(--text-secondary)' }}>Usuarios Registrados</h4>
            <h2 style={{ margin: 0 }}>{metrics.total_users}</h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px' }}>
            <Activity color="var(--success)" size={32} />
          </div>
          <div>
            <h4 style={{ margin: 0, color: 'var(--text-secondary)' }}>Usuarios Verificados</h4>
            <h2 style={{ margin: 0 }}>{metrics.verified_users}</h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px' }}>
            <AlertTriangle color="var(--danger)" size={32} />
          </div>
          <div>
            <h4 style={{ margin: 0, color: 'var(--text-secondary)' }}>Blacklist (Bloqueos)</h4>
            <h2 style={{ margin: 0 }}>{metrics.blacklist_count}</h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px' }}>
            <Database color="var(--warning)" size={32} />
          </div>
          <div>
            <h4 style={{ margin: 0, color: 'var(--text-secondary)' }}>Eventos (Logs)</h4>
            <h2 style={{ margin: 0 }}>{metrics.total_logs}</h2>
          </div>
        </div>
      </div>

      <h3>Registro de Eventos y Fraudes</h3>
      <div className="glass-panel" style={{ overflow: 'hidden', marginTop: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)' }}>
              <th style={{ padding: '1rem' }}>ID Evento</th>
              <th style={{ padding: '1rem' }}>Acción</th>
              <th style={{ padding: '1rem' }}>Detalles</th>
              <th style={{ padding: '1rem' }}>Fecha y Hora</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '1rem' }}>#{log.id}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '99px', 
                    fontSize: '0.85rem',
                    background: log.action === 'SUCCESS' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: log.action === 'SUCCESS' ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {log.action}
                  </span>
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{log.details}</td>
                <td style={{ padding: '1rem' }}>{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

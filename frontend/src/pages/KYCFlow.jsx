import React, { useState, useEffect } from 'react';
import DocumentCapture from '../components/KYC/DocumentCapture';
import LivenessCheck from '../components/KYC/LivenessCheck';
import ResultPanel from '../components/KYC/ResultPanel';

export default function KYCFlow() {
  const [step, setStep] = useState(1);
  const [docImage, setDocImage] = useState(null);
  const [liveImage, setLiveImage] = useState(null);
  const [docInfo, setDocInfo] = useState(null);
  const [kycResult, setKycResult] = useState(null);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const API_BASE = import.meta.env.VITE_API_BASE || '';
  const verifyFaceUrl = API_BASE ? `${API_BASE}/api/v1/kyc/verify-face` : '/api/v1/kyc/verify-face';
  const backendHealthUrl = API_BASE ? `${API_BASE}/api/v1/kyc/health` : '/api/v1/kyc/health';

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(backendHealthUrl, { method: 'GET' });
        setBackendAvailable(response.ok);
      } catch (error) {
        console.error('Backend health check failed:', error);
        setBackendAvailable(false);
      }
    };

    checkBackend();
  }, [backendHealthUrl]);

  const handleDocCapture = async (img, info) => {
    setDocImage(img);
    setDocInfo(info);
    setStep(2);
  };

  const handleLivenessCapture = async (img) => {
    setLiveImage(img);
    submitKYC(docImage, img, docInfo);
  };

  const submitKYC = async (docImg, liveImg, info) => {
    if (!docImg || !liveImg) {
      setKycResult({ success: false, message: 'No se han capturado ambas imágenes correctamente.' });
      setStep(3);
      return;
    }

    if (!backendAvailable) {
      setKycResult({ success: false, message: 'No se pudo conectar con el servidor. Verifica que el backend esté levantado en el puerto correcto.' });
      setStep(3);
      return;
    }

    setStep(3); // Loading or Result step
    try {
      const docBlob = await fetch(docImg).then((r) => r.blob());
      const liveBlob = await fetch(liveImg).then((r) => r.blob());

      const formData = new FormData();
      formData.append('doc_image', docBlob, 'doc.jpg');
      formData.append('live_image', liveBlob, 'live.jpg');
      if (info && info.document_number) {
        formData.append('document_number', info.document_number);
      } else {
        const fallbackNumber = `${Date.now()}`.slice(-8);
        formData.append('document_number', fallbackNumber);
      }

      const res = await fetch(verifyFaceUrl, {
        method: 'POST',
        body: formData,
      });

      let data;
      try {
        data = await res.json();
      } catch (parseError) {
        throw new Error('Respuesta no válida del servidor.');
      }

      if (res.ok) {
        setKycResult({ success: true, message: data.message || 'Verificación completada exitosamente.' });
      } else {
        const errorMsg = data.detail || data.error || data.message || 'Error desconocido en la verificación';
        setKycResult({
          success: false,
          message: errorMsg,
        });
      }
    } catch (err) {
      console.error('submitKYC error:', err);
      const message = err instanceof TypeError && err.message === 'Failed to fetch'
        ? 'No se pudo conectar con el servidor. Verifica que el backend esté levantado en el puerto correcto.'
        : err.message || 'Error de conexión con el servidor.';
      setKycResult({ success: false, message });
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>Verificación de Identidad</h2>
        <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>Paso {step} de 3</span>
      </div>

      {!backendAvailable && (
        <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '8px' }}>
          <strong>Atención:</strong> No se detecta conexión con el backend. Verifica que el servidor esté levantado en el puerto correcto.
        </div>
      )}

      {step === 1 && <DocumentCapture onCapture={handleDocCapture} />}
      {step === 2 && <LivenessCheck onCapture={handleLivenessCapture} />}
      {step === 3 && <ResultPanel result={kycResult} />}
    </div>
  );
}

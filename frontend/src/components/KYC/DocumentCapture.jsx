import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, Upload, CheckCircle } from 'lucide-react';

export default function DocumentCapture({ onCapture }) {
  const webcamRef = useRef(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImageSrc(imageSrc);
  }, [webcamRef]);

  const processImage = async () => {
    setIsProcessing(true);
    try {
      // En un flujo real, aquí llamaríamos a /api/v1/kyc/process-document
      // Para este demo, simularemos la extracción
      await new Promise(r => setTimeout(r, 1500));
      onCapture(imageSrc, { document_number: '73829104', full_text: 'DNI SIMULADO' });
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h3>Captura de Documento</h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Alinea tu documento de identidad (Cédula/DNI) dentro del recuadro y asegúrate de que haya buena iluminación.
      </p>

      {!imageSrc ? (
        <div style={{ position: 'relative', width: '100%', maxWidth: '500px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', border: '2px dashed var(--glass-border)' }}>
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            width="100%"
            videoConstraints={{ facingMode: 'environment' }}
          />
          {/* Overlay Guide */}
          <div style={{ position: 'absolute', top: '10%', left: '5%', width: '90%', height: '80%', border: '2px solid rgba(255,255,255,0.5)', borderRadius: '8px', pointerEvents: 'none' }}></div>
        </div>
      ) : (
        <div style={{ width: '100%', maxWidth: '500px', margin: '0 auto' }}>
          <img src={imageSrc} alt="Document" style={{ width: '100%', borderRadius: '12px', border: '2px solid var(--accent-color)' }} />
        </div>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        {!imageSrc ? (
          <button className="btn-primary" onClick={capture} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Camera size={20} />
            Capturar
          </button>
        ) : (
          <>
            <button className="btn-secondary" onClick={() => setImageSrc(null)} disabled={isProcessing}>
              Reintentar
            </button>
            <button className="btn-primary" onClick={processImage} disabled={isProcessing} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {isProcessing ? 'Procesando...' : <><CheckCircle size={20} /> Confirmar y Continuar</>}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

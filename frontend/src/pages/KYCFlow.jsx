import React, { useState } from 'react';
import DocumentCapture from '../components/KYC/DocumentCapture';
import LivenessCheck from '../components/KYC/LivenessCheck';
import ResultPanel from '../components/KYC/ResultPanel';

export default function KYCFlow() {
  const [step, setStep] = useState(1);
  const [docImage, setDocImage] = useState(null);
  const [liveImage, setLiveImage] = useState(null);
  const [docInfo, setDocInfo] = useState(null);
  const [kycResult, setKycResult] = useState(null);

  const handleDocCapture = async (img, info) => {
    setDocImage(img);
    setDocInfo(info);
    setStep(2);
  };

  const handleLivenessCapture = async (img) => {
    setLiveImage(img);
    // Here we would call the backend to verify the face
    submitKYC(docImage, img, docInfo);
  };

  const submitKYC = async (docImg, liveImg, info) => {
    setStep(3); // Loading or Result step
    try {
      // Convert base64 to blob
      const docBlob = await fetch(docImg).then(r => r.blob());
      const liveBlob = await fetch(liveImg).then(r => r.blob());

      const formData = new FormData();
      formData.append('doc_image', docBlob, 'doc.jpg');
      formData.append('live_image', liveBlob, 'live.jpg');
      if (info && info.document_number) {
        formData.append('document_number', info.document_number);
      } else {
        formData.append('document_number', '12345678'); // Fallback for prototype
      }

      const res = await fetch('http://localhost:8000/api/v1/kyc/verify-face', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setKycResult({ success: true, message: data.message });
      } else {
        setKycResult({ success: false, message: data.detail });
      }
    } catch (err) {
      setKycResult({ success: false, message: 'Error de conexión con el servidor.' });
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>Verificación de Identidad</h2>
        <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>Paso {step} de 3</span>
      </div>

      {step === 1 && <DocumentCapture onCapture={handleDocCapture} />}
      {step === 2 && <LivenessCheck onCapture={handleLivenessCapture} />}
      {step === 3 && <ResultPanel result={kycResult} />}
    </div>
  );
}

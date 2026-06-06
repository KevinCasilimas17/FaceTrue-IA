import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Upload, CheckCircle } from 'lucide-react';

export default function DocumentCapture({ onCapture }) {
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Tu navegador no admite cámara.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        streamRef.current = stream;

        if (videoRef.current) {
          const video = videoRef.current;
          video.srcObject = stream;
          video.muted = true;
          video.playsInline = true;
          video.autoplay = true;

          const metadataPromise = new Promise((resolve, reject) => {
            const onLoaded = () => {
              cleanup();
              resolve();
            };
            const onError = () => {
              cleanup();
              reject(new Error('Fallo al cargar el video de la cámara'));
            };
            const timeoutId = setTimeout(() => {
              cleanup();
              reject(new Error('Tiempo de carga de cámara agotado'));
            }, 7000);

            let cleanup = () => {
              clearTimeout(timeoutId);
              video.removeEventListener('loadedmetadata', onLoaded);
              video.removeEventListener('error', onError);
            };

            video.addEventListener('loadedmetadata', onLoaded, { once: true });
            video.addEventListener('error', onError, { once: true });
          });

          const playPromise = video.play();
          if (playPromise) {
            try {
              await playPromise;
            } catch (playError) {
              if (playError.name !== 'AbortError') {
                throw playError;
              }
            }
          }

          await metadataPromise;
          setCameraReady(true);
        }
      } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        setCameraError('No se pudo acceder a la cámara. Usa la carga de archivo si es necesario.');
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const capture = useCallback(() => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL('image/jpeg');
    setImageSrc(image);
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadButton = () => {
    fileInputRef.current?.click();
  };

  const clearImage = () => {
    setImageSrc(null);
  };

  const processImage = async () => {
    if (!imageSrc) return;

    setIsProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const documentNumber = `${Date.now()}`.slice(-8);
      onCapture(imageSrc, { document_number: documentNumber, full_text: 'DNI SIMULADO' });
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

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button className="btn-primary" onClick={capture} disabled={!cameraReady} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Camera size={20} />
          Capturar con cámara
        </button>
        <button className="btn-secondary" onClick={handleUploadButton} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Upload size={20} />
          Cargar imagen del documento
        </button>
      </div>

      {cameraError && (
        <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{cameraError}</p>
      )}

      <div style={{ position: 'relative', width: '100%', maxWidth: '500px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', border: '2px dashed var(--glass-border)', minHeight: '320px' }}>
        <video
          ref={videoRef}
          muted
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: imageSrc ? 'none' : 'block' }}
        />

        {imageSrc ? (
          <img
            src={imageSrc}
            alt="Documento capturado"
            style={{ width: '100%', borderRadius: '12px', border: '2px solid var(--accent-color)' }}
          />
        ) : (
          <div style={{ position: 'absolute', top: '10%', left: '5%', width: '90%', height: '80%', border: '2px solid rgba(255,255,255,0.5)', borderRadius: '8px', pointerEvents: 'none' }} />
        )}
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        {imageSrc ? (
          <>
            <button className="btn-secondary" onClick={clearImage} disabled={isProcessing}>
              Reintentar
            </button>
            <button className="btn-primary" onClick={processImage} disabled={isProcessing} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {isProcessing ? 'Procesando...' : <><CheckCircle size={20} /> Confirmar y Continuar</>}
            </button>
          </>
        ) : (
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
            Puedes capturar el documento con la cámara o cargar una imagen desde tu dispositivo.
          </p>
        )}
      </div>
    </div>
  );
}

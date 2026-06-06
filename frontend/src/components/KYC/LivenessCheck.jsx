import React, { useRef, useState, useEffect, useCallback } from 'react';
import { AlertCircle } from 'lucide-react';

export default function LivenessCheck({ onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const motionCanvasRef = useRef(null);
  const previousFrameRef = useRef(null);
  const previousFaceRef = useRef(null);
  const movementScoreRef = useRef(0);
  const facePresenceRef = useRef(false);
  const [instruction, setInstruction] = useState('Por favor, mira directamente a la cámara');
  const [livenessPassed, setLivenessPassed] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [streamReady, setStreamReady] = useState(false);
  const [movementScore, setMovementScore] = useState(0);
  const [movementDetected, setMovementDetected] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [challengeStage, setChallengeStage] = useState(1);
  const [failed, setFailed] = useState(false);
  const [verificationError, setVerificationError] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [faceDetectorSupported, setFaceDetectorSupported] = useState(false);

  const verifyLivenessUrl = import.meta.env.VITE_API_BASE
    ? `${import.meta.env.VITE_API_BASE}/api/v1/kyc/verify-liveness`
    : '/api/v1/kyc/verify-liveness';

  useEffect(() => {
    setFaceDetectorSupported(typeof window.FaceDetector === 'function');
  }, []);

  useEffect(() => {
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Tu navegador no admite cámara.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) return;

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
        setStreamReady(true);
      } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        setCameraError('No se pudo acceder a la cámara para la prueba de vida.');
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const verifyLiveness = useCallback(async (imageSrc) => {
    setIsVerifying(true);
    setVerificationError(null);
    try {
      const blob = await fetch(imageSrc).then((r) => r.blob());
      const formData = new FormData();
      formData.append('file', blob, 'live.jpg');

      const res = await fetch(verifyLivenessUrl, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data.detail || data.error || data.message || 'La verificación de prueba de vida falló.';
        console.warn('Liveness verification failed:', errorMsg, data);
        throw new Error(errorMsg);
      }

      return data;
    } catch (error) {
      console.error('verifyLiveness error:', error);
      const msg = error.message || 'Error al verificar la prueba de vida. Intenta de nuevo con tu cara real.';
      setVerificationError(msg);
      return null;
    } finally {
      setIsVerifying(false);
    }
  }, [verifyLivenessUrl]);

  const captureFinal = useCallback(async () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      setCameraError('No se pudo capturar la imagen de la cámara. Intenta de nuevo.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageSrc = canvas.toDataURL('image/jpeg', 0.9);

    setIsVerifying(true);
    const verification = await verifyLiveness(imageSrc);
    setIsVerifying(false);
    
    if (verification) {
      setCapturedImage(imageSrc);
      setInstruction('✅ Prueba de vida exitosa. Enviando imagen...');
      setLivenessPassed(true);
      setTimeout(() => onCapture(imageSrc), 500);
    } else {
      setInstruction('❌ Prueba de vida rechazada. Intenta de nuevo.');
      setFailed(true);
      setCapturedImage(null);
    }
  }, [onCapture, verifyLiveness]);

  const resetChallenge = useCallback(() => {
    setFailed(false);
    setCapturedImage(null);
    setLivenessPassed(false);
    setVerificationError(null);
    setInstruction('Por favor, mira directamente a la cámara');
    movementScoreRef.current = 0;
    facePresenceRef.current = false;
    previousFrameRef.current = null;
    previousFaceRef.current = null;
    setMovementScore(0);
    setMovementDetected(false);
    setFaceDetected(false);
    setChallengeStage(1);
  }, []);

  useEffect(() => {
    if (!streamReady || capturedImage || failed) return;

    const motionCanvas = document.createElement('canvas');
    motionCanvas.width = 160;
    motionCanvas.height = 120;
    motionCanvasRef.current = motionCanvas;

    const checkMotion = async () => {
      const video = videoRef.current;
      const canvas = motionCanvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const previous = previousFrameRef.current;

      if (previous) {
        let diffCount = 0;
        const totalPixels = frame.data.length / 4;

        for (let i = 0; i < frame.data.length; i += 4) {
          const delta = Math.abs(frame.data[i] - previous.data[i])
            + Math.abs(frame.data[i + 1] - previous.data[i + 1])
            + Math.abs(frame.data[i + 2] - previous.data[i + 2]);
          if (delta > 15) {
            diffCount += 1;
          }
        }

        const movementRatio = diffCount / totalPixels;
        if (movementRatio > 0.005) {
          movementScoreRef.current = Math.min(movementScoreRef.current + 2, 100);
          setMovementScore(movementScoreRef.current);
          if (!movementDetected) {
            setMovementDetected(true);
          }
        }
      }

      previousFrameRef.current = frame;

      if (faceDetectorSupported && typeof window.FaceDetector === 'function') {
        try {
          const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
          const faces = await detector.detect(video);
          if (faces.length > 0) {
            facePresenceRef.current = true;
            setFaceDetected(true);
            const face = faces[0];
            const previousFace = previousFaceRef.current;
            if (previousFace) {
              const dx = Math.abs(face.boundingBox.x - previousFace.boundingBox.x);
              const dy = Math.abs(face.boundingBox.y - previousFace.boundingBox.y);
              const dw = Math.abs(face.boundingBox.width - previousFace.boundingBox.width);
              const dh = Math.abs(face.boundingBox.height - previousFace.boundingBox.height);
              if (dx > 2 || dy > 2 || dw > face.boundingBox.width * 0.01 || dh > face.boundingBox.height * 0.01) {
                movementScoreRef.current = Math.min(movementScoreRef.current + 2, 100);
                setMovementScore(movementScoreRef.current);
                if (!movementDetected) {
                  setMovementDetected(true);
                }
              }
            }
            previousFaceRef.current = face;
          }
        } catch (error) {
          // Fallback to motion-only detection when FaceDetector is unavailable or fails.
        }
      }
    };

    const interval = setInterval(checkMotion, 200);
    return () => clearInterval(interval);
  }, [streamReady, capturedImage, failed, movementDetected, faceDetectorSupported]);

  useEffect(() => {
    if (!streamReady || capturedImage || failed) return;

    setInstruction('Por favor, mira directamente a la cámara');
    movementScoreRef.current = 0;
    facePresenceRef.current = false;
    setMovementScore(0);
    setMovementDetected(false);
    setFaceDetected(false);
    setChallengeStage(1);

    const stageTimers = [
      setTimeout(() => {
        setInstruction('Parpadea o sonríe para demostrar que eres una persona real.');
        setChallengeStage(2);
      }, 1500),
      setTimeout(() => {
        setInstruction('Cualquier movimiento natural es válido: parpadea, sonríe o mueve la cabeza.');
        setChallengeStage(3);
      }, 4500),
      setTimeout(() => {
        const faceOk = facePresenceRef.current || faceDetected;
        const motionOk = movementScoreRef.current >= 1 || movementDetected;

        if (faceOk || movementScoreRef.current >= 1 || movementDetected) {
          setInstruction('Movimiento detectado. Capturando rostro...');
          captureFinal();
        } else {
          setInstruction('No se detectó movimiento. Por favor, parpadea o mueve tu cara.');
          setFailed(true);
        }
      }, 8000),
    ];

    return () => stageTimers.forEach(clearTimeout);
  }, [streamReady, capturedImage, failed, captureFinal, faceDetected, movementDetected]);

  return (
    <div style={{ textAlign: 'center' }}>
      <h3>Prueba de Vida (Liveness)</h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', minHeight: '30px' }}>
        Sigue las instrucciones en pantalla para verificar que eres una persona real.
      </p>

      <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--accent-color)', borderRadius: '8px', marginBottom: '2rem', display: 'inline-block' }}>
        <h4 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={20} color="var(--accent-color)" />
          {instruction}
        </h4>
      </div>

      {cameraError && (
        <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{cameraError}</p>
      )}

      {verificationError && (
        <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.15)', border: '2px solid var(--danger)', borderRadius: '8px', marginBottom: '1rem' }}>
          <p style={{ margin: 0, color: 'var(--danger)', fontWeight: 'bold' }}>
            🚫 {verificationError}
          </p>
        </div>
      )}

      {failed && (
        <div style={{ marginBottom: '1rem' }}>
          <p style={{ color: 'var(--danger)', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Prueba de vida no válida
          </p>
          <button className="btn-secondary" onClick={resetChallenge} style={{ marginTop: '0.5rem' }}>
            Reintentar
          </button>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <span style={{ color: faceDetected ? 'var(--success)' : 'var(--text-secondary)' }}>
          {faceDetected ? '📷 Rostro detectado' : '⌛ Detectando rostro...'}
        </span>
        <span style={{ color: movementDetected ? 'var(--success)' : 'var(--text-secondary)' }}>
          {movementDetected ? '✅ Movimiento detectado' : '➡️ Mueve tu cara o parpadea'}
        </span>
      </div>

      <div style={{ position: 'relative', width: '300px', height: '300px', margin: '0 auto', borderRadius: '50%', overflow: 'hidden', border: livenessPassed ? '4px solid var(--success)' : '4px solid var(--accent-color)', boxShadow: livenessPassed ? '0 0 20px rgba(16, 185, 129, 0.5)' : 'none', transition: 'all 0.5s ease' }}>
        <video
          ref={videoRef}
          muted
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: capturedImage ? 'none' : 'block' }}
        />

        {capturedImage && (
          <img
            src={capturedImage}
            alt="Captura de prueba de vida"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}

        {isVerifying && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)', color: '#fff', fontWeight: 'bold' }}>
            Verificando prueba de vida...
          </div>
        )}
      </div>

      <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
        {faceDetectorSupported
          ? 'Este navegador admite detección facial mejorada.'
          : 'Usando detección de movimiento. Si es posible, usa Chrome o Edge para mejor exactitud.'}
      </p>

      <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <p style={{ margin: '0.25rem 0' }}>Detectamos movimiento natural en tu rostro para evitar fotos estáticas.</p>
        <p style={{ margin: '0.25rem 0' }}>Puntuación de movimiento: {movementScore}</p>
      </div>
    </div>
  );
}

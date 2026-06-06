import cv2
import numpy as np

FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')


def _decode_image(image_bytes: bytes):
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img


def _detect_face(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=6, minSize=(80, 80))
    return faces


def _detect_screen_pattern(img):
    """
    Detects moire patterns and screen artifacts typical of screenshots or photos of screens.
    Returns confidence that the image is from a screen/printed photo (0-100).
    """
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # High-frequency noise detection (screens often have regular patterns)
    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    laplacian_var = laplacian.var()
    
    # FFT analysis for periodic patterns (moire)
    f_transform = np.fft.fft2(gray)
    f_shift = np.fft.fftshift(f_transform)
    magnitude = np.abs(f_shift)
    
    # Check for spectral spikes (periodic patterns)
    center_h, center_w = magnitude.shape[0] // 2, magnitude.shape[1] // 2
    center_region = magnitude[center_h-20:center_h+20, center_w-20:center_w+20]
    periphery_magnitude = np.mean(magnitude) if magnitude.size > 0 else 0
    center_magnitude = np.mean(center_region) if center_region.size > 0 else 0
    
    spectral_ratio = periphery_magnitude / (center_magnitude + 1e-6)
    
    # Low entropy often means compressed or low-quality screen capture
    hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
    hist_norm = hist.ravel() / hist.sum()
    entropy = -np.sum(hist_norm * np.log2(hist_norm + 1e-6))
    
    # Combine signals
    screen_confidence = 0
    if spectral_ratio > 1.3:
        screen_confidence += 30
    if entropy < 4.5:
        screen_confidence += 30
    if laplacian_var < 100:
        screen_confidence += 20
    
    return min(screen_confidence, 100)


def check_spoofing(image_bytes: bytes):
    """
    Anti-Spoofing check: detects if image is from a real face or a screen/photo.
    """
    img = _decode_image(image_bytes)
    if img is None:
        return {
            'is_real': False,
            'score': 0.0,
            'detail': 'No se pudo leer la imagen.'
        }

    faces = _detect_face(img)
    if len(faces) == 0:
        return {
            'is_real': False,
            'score': 0.0,
            'detail': 'No se detecta un rostro claro. Asegúrate de mostrar tu cara directamente a la cámara.'
        }

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    brightness = float(np.mean(gray))
    contrast = float(np.std(gray))
    screen_score = _detect_screen_pattern(img)

    reason = []
    if variance < 15.0:
        reason.append('La imagen es muy borrosa.')
    if brightness < 25 or brightness > 235:
        reason.append('Iluminación incorrecta.')
    if contrast < 5.0:
        reason.append('Contraste muy bajo.')
    if screen_score > 50:
        reason.append('Parece una foto de pantalla o imagen impresa. Muestra tu cara real directamente.')

    is_real = (variance >= 15.0 and 25 <= brightness <= 235 and contrast >= 5.0 and screen_score <= 50)

    return {
        'is_real': is_real,
        'score': float(variance),
        'brightness': brightness,
        'contrast': contrast,
        'screen_score': screen_score,
        'detail': ' '.join(reason) if reason else 'Rostro real detectado.'
    }


from deepface import DeepFace
import cv2
import numpy as np


def _decode_image(image_bytes: bytes):
    nparr = np.frombuffer(image_bytes, np.uint8)
    return cv2.imdecode(nparr, cv2.IMREAD_COLOR)


def _extract_first_face(image_bytes: bytes):
    img = _decode_image(image_bytes)
    if img is None:
        return None
    # Try multiple detector backends and scales to increase robustness
    backends = ['retinaface', 'mtcnn', 'opencv', 'mediapipe']
    attempts = []
    try:
        for backend in backends:
            try:
                faces = DeepFace.extract_faces(img_path=img, detector_backend=backend, enforce_detection=False)
            except Exception as e:
                attempts.append(f"backend {backend} failed: {e}")
                faces = []

            if faces:
                first_face = faces[0]
                if isinstance(first_face, dict) and 'face' in first_face:
                    return first_face['face']
                return first_face

        # Try resizing (scale up) and re-detect
        h, w = img.shape[:2]
        scales = [1.3, 1.5, 2.0]
        for s in scales:
            resized = cv2.resize(img, (int(w * s), int(h * s)))
            for backend in backends:
                try:
                    faces = DeepFace.extract_faces(img_path=resized, detector_backend=backend, enforce_detection=False)
                except Exception as e:
                    attempts.append(f"scale {s} backend {backend} failed: {e}")
                    faces = []

                if faces:
                    first_face = faces[0]
                    if isinstance(first_face, dict) and 'face' in first_face:
                        return first_face['face']
                    return first_face

        # Try histogram equalization to improve contrast
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        equalized = cv2.equalizeHist(gray)
        equalized_bgr = cv2.cvtColor(equalized, cv2.COLOR_GRAY2BGR)
        for backend in ['retinaface', 'mtcnn', 'opencv']:
            try:
                faces = DeepFace.extract_faces(img_path=equalized_bgr, detector_backend=backend, enforce_detection=False)
            except Exception as e:
                attempts.append(f"equalized backend {backend} failed: {e}")
                faces = []

            if faces:
                first_face = faces[0]
                if isinstance(first_face, dict) and 'face' in first_face:
                    return first_face['face']
                return first_face

        # no faces found
        return None
    except Exception:
        return None


def _normalize_embedding(embedding):
    if embedding is None:
        return None

    if isinstance(embedding, dict) and 'embedding' in embedding:
        return embedding['embedding']

    if isinstance(embedding, list) and embedding:
        first_item = embedding[0]
        if isinstance(first_item, dict) and 'embedding' in first_item:
            return first_item['embedding']
        return first_item

    return embedding


def extract_face_embedding(image_bytes: bytes):
    """
    Extracts face embedding using DeepFace (Facenet).
    """
    face_image = _extract_first_face(image_bytes)
    if face_image is None:
        return None

    try:
        embedding = DeepFace.represent(img_path=face_image, model_name="Facenet", enforce_detection=False)
        return _normalize_embedding(embedding)
    except Exception:
        return None


def verify_faces(img1_bytes: bytes, img2_bytes: bytes):
    """
    Compare two faces. Returns True if match, False otherwise.
    Uses a slightly relaxed threshold for better acceptance rate.
    """
    face1 = _extract_first_face(img1_bytes)
    face2 = _extract_first_face(img2_bytes)

    if face1 is None or face2 is None:
        return {
            "verified": False,
            "error": "No se detectó una cara clara en el documento o en la imagen en vivo. Asegúrate de que tu rostro sea visible."
        }

    try:
        result = DeepFace.verify(img1_path=face1, img2_path=face2, model_name="Facenet", enforce_detection=False)
        if isinstance(result, dict):
            distance = result.get("distance", float('inf'))
            threshold = result.get("threshold", 0.6)
            custom_threshold = threshold * 1.1
            
            verified = distance <= custom_threshold
            
            return {
                "verified": verified,
                "distance": distance,
                "threshold": threshold,
                "error": None if verified else f"El rostro en la cámara no coincide con el documento. Intenta de nuevo."
            }
        return {"verified": False, "error": "No se pudo procesar el resultado de verificación facial"}
    except Exception as e:
        return {"verified": False, "error": f"Error en la verificación: {str(e)[:100]}"}

from deepface import DeepFace
import cv2
import numpy as np
import tempfile
import os

def extract_face_embedding(image_bytes: bytes):
    """
    Extracts face embedding using DeepFace (Facenet).
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Save temporarily because deepface sometimes prefers file paths or numpy arrays
    # We will use numpy array
    try:
        embedding = DeepFace.represent(img_path=img, model_name="Facenet", enforce_detection=True)
        return embedding[0]['embedding']
    except ValueError as e:
        # No face detected
        return None

def verify_faces(img1_bytes: bytes, img2_bytes: bytes):
    """
    Compare two faces. Returns True if match, False otherwise.
    """
    nparr1 = np.frombuffer(img1_bytes, np.uint8)
    img1 = cv2.imdecode(nparr1, cv2.IMREAD_COLOR)
    
    nparr2 = np.frombuffer(img2_bytes, np.uint8)
    img2 = cv2.imdecode(nparr2, cv2.IMREAD_COLOR)
    
    try:
        result = DeepFace.verify(img1_path=img1, img2_path=img2, model_name="Facenet", enforce_detection=True)
        return {
            "verified": result["verified"],
            "distance": result["distance"],
            "threshold": result["threshold"]
        }
    except ValueError:
        return {"verified": False, "error": "Face not detected in one or both images"}

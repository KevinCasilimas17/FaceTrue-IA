import cv2
import numpy as np

def check_spoofing(image_bytes: bytes):
    """
    Basic Anti-Spoofing check using blur/texture analysis.
    In a real scenario, a trained MiniFASNet model should be used.
    This function analyzes the Laplacian variance to detect screens (which often appear blurry or have moire patterns).
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Check for blurriness
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    
    # Threshold for blur (photos of photos are often blurrier)
    # A real model is needed for robust protection.
    is_real = variance > 50.0 
    
    return {
        "is_real": is_real,
        "score": variance
    }

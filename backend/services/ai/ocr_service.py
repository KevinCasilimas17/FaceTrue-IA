import easyocr
import cv2
import numpy as np
import re

# Initialize the EasyOCR reader (loads model into memory)
reader = easyocr.Reader(['es', 'en'], gpu=False)

def extract_document_info(image_bytes: bytes):
    """
    Extract text from an image using EasyOCR.
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Read text
    results = reader.readtext(img, detail=0)
    full_text = " ".join(results)
    
    # Try to extract a DNI/ID number (basic regex for 8-10 digits)
    doc_match = re.search(r'\b\d{8,11}\b', full_text)
    doc_number = doc_match.group(0) if doc_match else "Unknown"
    
    return {
        "full_text": full_text,
        "document_number": doc_number,
        "raw_results": results
    }

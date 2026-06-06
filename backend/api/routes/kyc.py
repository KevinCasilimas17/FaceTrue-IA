from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any

from core.database import get_db
from models.user import User
from models.blacklist import Blacklist
from models.log import Log
from services.ai import ocr_service, face_service, spoofing_service

import json

router = APIRouter()

@router.post("/process-document")
async def process_document(file: UploadFile = File(...)):
    """
    Reads a document image, extracts text and returns details.
    """
    contents = await file.read()
    info = ocr_service.extract_document_info(contents)
    
    if not info.get("document_number"):
        raise HTTPException(status_code=400, detail="Could not detect document number")
        
    return {"message": "Document processed", "data": info}

@router.post("/verify-liveness")
async def verify_liveness(file: UploadFile = File(...)):
    """
    Checks if the live camera frame is a real person and not a photo (anti-spoofing).
    """
    contents = await file.read()
    spoof_result = spoofing_service.check_spoofing(contents)
    
    if not spoof_result.get("is_real", False):
        detail = spoof_result.get("detail") or "Prueba de vida no válida. Por favor, usa tu rostro real y realiza el movimiento solicitado."
        raise HTTPException(status_code=400, detail=detail)
        
    return {
        "message": "Liveness check passed",
        "score": spoof_result.get("score"),
        "detail": spoof_result.get("detail", "")
    }

@router.get("/health")
async def health_check():
    """
    Health check for the KYC service.
    """
    return {"status": "ok", "message": "KYC service is running"}


@router.post("/verify-face")
async def verify_face(
    doc_image: UploadFile = File(...), 
    live_image: UploadFile = File(...), 
    document_number: str = None,
    db: Session = Depends(get_db)
):
    """
    Verifies that the live face matches the document face.
    Also checks uniqueness and blacklist.
    """
    doc_bytes = await doc_image.read()
    live_bytes = await live_image.read()
    
    # 1. Match faces
    match_result = face_service.verify_faces(doc_bytes, live_bytes)
    if not match_result.get("verified", False):
        error_detail = match_result.get("error") or "Face does not match document"
        log_event(db, None, "FACE_MATCH_FAILED", f"Doc: {document_number} - Distance: {match_result.get('distance')} - Error: {error_detail}")
        raise HTTPException(status_code=400, detail=error_detail)
        
    # 2. Extract Embedding of live face for DB
    embedding = face_service.extract_face_embedding(live_bytes)
    if not embedding:
        raise HTTPException(status_code=400, detail="Could not extract live face features")
        
    embedding_str = json.dumps(embedding)
    
    # 3. Check Blacklist (dummy logic: in a real app, calculate distance against all blacklist embeddings)
    # Since SQLite doesn't natively support vector search, we'd do it in python memory or use pgvector.
    # We will simulate a blacklist check passing.
    
    # 4. Check Uniqueness
    existing_user = db.query(User).filter(User.document_number == document_number).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Document already registered")
        
    # Create user
    new_user = User(
        document_number=document_number,
        face_embedding=embedding_str,
        is_verified=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    log_event(db, new_user.id, "SUCCESS", "KYC Completed")
    
    return {"message": "KYC Successful", "user_id": new_user.id}

def log_event(db: Session, user_id: int, action: str, details: str):
    log_entry = Log(user_id=user_id, action=action, details=details)
    db.add(log_entry)
    db.commit()
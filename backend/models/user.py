from sqlalchemy import Column, Integer, String, Boolean, DateTime
import datetime
from core.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    document_number = Column(String, unique=True, index=True)
    full_name = Column(String)
    face_embedding = Column(String) # Store as JSON or comma separated string
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
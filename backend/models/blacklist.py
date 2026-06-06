from sqlalchemy import Column, Integer, String, DateTime
import datetime
from core.database import Base

class Blacklist(Base):
    __tablename__ = "blacklist"
    
    id = Column(Integer, primary_key=True, index=True)
    face_embedding = Column(String) # Embeddings to match against
    reason = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
import datetime
from core.database import Base

class Log(Base):
    __tablename__ = "logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String) # KYC_START, DOC_VERIFIED, LIVENESS_FAILED, FACE_MATCH_FAILED, SUCCESS
    details = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

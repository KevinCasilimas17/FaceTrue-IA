from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from models.user import User
from models.log import Log
from models.blacklist import Blacklist

router = APIRouter()

@router.get("/metrics")
def get_metrics(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    verified_users = db.query(User).filter(User.is_verified == True).count()
    total_logs = db.query(Log).count()
    total_blacklist = db.query(Blacklist).count()
    
    return {
        "total_users": total_users,
        "verified_users": verified_users,
        "total_logs": total_logs,
        "blacklist_count": total_blacklist
    }

@router.get("/logs")
def get_logs(db: Session = Depends(get_db)):
    logs = db.query(Log).order_by(Log.created_at.desc()).limit(50).all()
    return logs

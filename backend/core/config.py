import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "FaceTrust-IA KYC API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # SQLite para desarrollo rápido y fácil
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./facetrust.db")
    
    SECRET_KEY: str = "super-secret-key-facetrust-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    class Config:
        case_sensitive = True

settings = Settings()

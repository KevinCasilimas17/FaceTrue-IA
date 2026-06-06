from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from core.database import engine, Base

# Create tables
from models import user, log, blacklist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API"}

# We will include routers later
from api.routes import kyc, admin  

app.include_router(kyc.router, prefix="/api/v1/kyc", tags=["KYC"])
app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])
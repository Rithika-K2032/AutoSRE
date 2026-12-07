
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI

from app.api import (
    projects,
    incidents,
    reproduction,
    investigations,
    repairs,
)


app = FastAPI(
    title="AutoSRE Backend",
    description="Evidence-Guided Autonomous Software Recovery",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(incidents.router)
app.include_router(reproduction.router)
app.include_router(investigations.router)
app.include_router(repairs.router)


@app.get("/")
def home():
    return {
        "message": "AutoSRE Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }

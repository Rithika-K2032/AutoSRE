from fastapi import FastAPI
from app.database.db import engine, Base
from app.models import models
from app.api import projects, incidents

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AutoSRE Backend")

app.include_router(projects.router)
app.include_router(incidents.router)

@app.get("/")
def home():
    return {"message": "AutoSRE Backend is running"}

@app.get("/health")
def health():
    return {"status": "healthy"}
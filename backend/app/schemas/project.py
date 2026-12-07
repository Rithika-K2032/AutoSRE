from pydantic import BaseModel, HttpUrl

class ProjectCreate(BaseModel):
    name: str
    repository_url: HttpUrl

class ProjectResponse(BaseModel):
    id: str
    name: str
    repository_url: str
    language: str | None
    framework: str | None
    status: str

    model_config = {"from_attributes": True}
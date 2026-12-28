from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SightingInput(BaseModel):
    client_id: str = Field(min_length=1, max_length=128)
    bird_id: str = Field(min_length=1, max_length=128)
    observed_at: datetime
    location: str = Field(min_length=1, max_length=255)
    notes: str = Field(default="", max_length=2000)
    created_at: datetime | None = None


class SyncRequest(BaseModel):
    sightings: list[SightingInput] = Field(min_length=1, max_length=500)


class SightingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    client_id: str
    bird_id: str
    observed_at: datetime
    location: str
    notes: str
    created_at: datetime


class SyncResponse(BaseModel):
    synced: int
    sightings: list[SightingOut]

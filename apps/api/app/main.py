from datetime import datetime, timezone

from fastapi import Depends, FastAPI, Header
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Sighting
from .packs import DEMO_PACKS
from .schemas import SightingOut, SyncRequest, SyncResponse

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Wings API", version="0.1.0")


def get_user_id(x_user_id: str = Header(default="prototype-user", alias="X-User-Id")) -> str:
    return x_user_id


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/packs")
def packs() -> list[dict[str, object]]:
    return DEMO_PACKS


@app.post("/sightings/sync", response_model=SyncResponse)
def sync_sightings(
    payload: SyncRequest,
    database: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> SyncResponse:
    records: list[Sighting] = []
    for item in payload.sightings:
        record = database.scalar(
            select(Sighting).where(
                Sighting.user_id == user_id,
                Sighting.client_id == item.client_id,
            )
        )
        if record is None:
            record = Sighting(
                user_id=user_id,
                client_id=item.client_id,
                bird_id=item.bird_id,
                observed_at=item.observed_at,
                location=item.location,
                notes=item.notes,
                created_at=item.created_at or datetime.now(timezone.utc),
            )
            database.add(record)
        else:
            record.bird_id = item.bird_id
            record.observed_at = item.observed_at
            record.location = item.location
            record.notes = item.notes
        records.append(record)

    database.commit()
    for record in records:
        database.refresh(record)

    return SyncResponse(
        synced=len(records),
        sightings=[SightingOut.model_validate(record) for record in records],
    )


@app.get("/sightings", response_model=list[SightingOut])
def list_sightings(
    database: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> list[SightingOut]:
    records = database.scalars(
        select(Sighting)
        .where(Sighting.user_id == user_id)
        .order_by(Sighting.observed_at.desc())
    ).all()
    return [SightingOut.model_validate(record) for record in records]

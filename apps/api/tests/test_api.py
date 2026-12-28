import os

os.environ["DATABASE_URL"] = "sqlite://"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def override_get_db():
    database = TestingSessionLocal()
    try:
        yield database
    finally:
        database.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def sighting_payload(client_id: str = "client-1") -> dict[str, object]:
    return {
        "sightings": [
            {
                "client_id": client_id,
                "bird_id": "european-robin",
                "observed_at": "2026-01-02T10:00:00Z",
                "location": "Garden hide",
                "notes": "Near the feeder",
                "created_at": "2026-01-02T10:01:00Z",
            }
        ]
    }


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_packs() -> None:
    response = client.get("/packs")
    assert response.status_code == 200
    assert {pack["id"] for pack in response.json()} == {"garden-birds", "wetland-birds"}


def test_sync_creates_and_lists_sighting() -> None:
    response = client.post("/sightings/sync", json=sighting_payload(), headers={"X-User-Id": "alice"})
    assert response.status_code == 200
    assert response.json()["synced"] == 1

    listed = client.get("/sightings", headers={"X-User-Id": "alice"})
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["location"] == "Garden hide"


def test_sync_retry_is_idempotent() -> None:
    first = client.post("/sightings/sync", json=sighting_payload(), headers={"X-User-Id": "alice"})
    second = client.post("/sightings/sync", json=sighting_payload(), headers={"X-User-Id": "alice"})
    assert first.status_code == 200
    assert second.status_code == 200

    listed = client.get("/sightings", headers={"X-User-Id": "alice"})
    assert len(listed.json()) == 1


def test_sightings_are_isolated_by_user() -> None:
    client.post("/sightings/sync", json=sighting_payload(), headers={"X-User-Id": "alice"})
    listed = client.get("/sightings", headers={"X-User-Id": "bob"})
    assert listed.json() == []


def test_location_is_required() -> None:
    payload = sighting_payload()
    payload["sightings"][0]["location"] = ""
    response = client.post("/sightings/sync", json=payload)
    assert response.status_code == 422

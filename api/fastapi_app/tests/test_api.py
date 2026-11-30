import sys
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Ensure api/fastapi_app is importable when pytest runs from repo root or container
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from database import Base, get_db  # noqa: E402
from main import app  # noqa: E402

# In-memory SQLite DB for fast, isolated unit tests
TEST_ENGINE = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)
Base.metadata.create_all(bind=TEST_ENGINE)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_create_circuit_validation_error():
    bad_payload = {
        "name": "bad-circuit",
        "latency_ms": -10.0,
        "packet_loss_pct": 0.1,
        "bandwidth_util_pct": 20.0,
        "status": "HEALTHY",
    }
    res = client.post("/circuits", json=bad_payload)
    assert res.status_code == 422


def test_crud_lifecycle():
    # Create
    payload = {
        "name": "delhi-edge-01",
        "latency_ms": 14.2,
        "packet_loss_pct": 0.1,
        "bandwidth_util_pct": 35.0,
        "status": "HEALTHY",
    }
    create_res = client.post("/circuits", json=payload)
    assert create_res.status_code == 201
    created = create_res.json()
    circuit_id = created["id"]
    assert created["name"] == "delhi-edge-01"

    # Read list & single
    list_res = client.get("/circuits")
    assert list_res.status_code == 200
    assert any(item["id"] == circuit_id for item in list_res.json())

    get_res = client.get(f"/circuits/{circuit_id}")
    assert get_res.status_code == 200
    assert get_res.json()["latency_ms"] == 14.2

    # Update
    update_payload = {**payload, "latency_ms": 75.5, "status": "DEGRADED"}
    put_res = client.put(f"/circuits/{circuit_id}", json=update_payload)
    assert put_res.status_code == 200
    assert put_res.json()["status"] == "DEGRADED"

    # Delete
    del_res = client.delete(f"/circuits/{circuit_id}")
    assert del_res.status_code == 200
    assert del_res.json()["deleted_id"] == circuit_id

    # Confirm 404 after delete
    missing_res = client.get(f"/circuits/{circuit_id}")
    assert missing_res.status_code == 404

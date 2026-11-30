from contextlib import asynccontextmanager
from typing import List

from fastapi import Depends, FastAPI, HTTPException, status
from prometheus_fastapi_instrumentator import Instrumentator
from sqlalchemy import text
from sqlalchemy.orm import Session

import models
import schemas
from database import Base, engine, get_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="MLOps Circuit CRUD API",
    description="RESTful CRUD service backed by PostgreSQL with interactive Swagger UI",
    version="1.0.0",
    root_path="/fastapi",
    lifespan=lifespan,
)
Instrumentator().instrument(app).expose(app)


@app.get("/health", tags=["Ops"])
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "service": "fastapi", "db": "connected"}


@app.post("/circuits", response_model=schemas.CircuitOut, status_code=status.HTTP_201_CREATED, tags=["Circuits"])
def create_circuit(payload: schemas.CircuitCreate, db: Session = Depends(get_db)):
    circuit = models.Circuit(**payload.model_dump())
    db.add(circuit)
    db.commit()
    db.refresh(circuit)
    return circuit


@app.get("/circuits", response_model=List[schemas.CircuitOut], tags=["Circuits"])
def list_circuits(db: Session = Depends(get_db)):
    return db.query(models.Circuit).order_by(models.Circuit.id).all()


@app.get("/circuits/{circuit_id}", response_model=schemas.CircuitOut, tags=["Circuits"])
def get_circuit(circuit_id: int, db: Session = Depends(get_db)):
    circuit = db.query(models.Circuit).filter(models.Circuit.id == circuit_id).first()
    if not circuit:
        raise HTTPException(status_code=404, detail="Circuit not found")
    return circuit


@app.put("/circuits/{circuit_id}", response_model=schemas.CircuitOut, tags=["Circuits"])
def update_circuit(circuit_id: int, payload: schemas.CircuitUpdate, db: Session = Depends(get_db)):
    circuit = db.query(models.Circuit).filter(models.Circuit.id == circuit_id).first()
    if not circuit:
        raise HTTPException(status_code=404, detail="Circuit not found")
    for key, value in payload.model_dump().items():
        setattr(circuit, key, value)
    db.commit()
    db.refresh(circuit)
    return circuit


@app.delete("/circuits/{circuit_id}", status_code=status.HTTP_200_OK, tags=["Circuits"])
def delete_circuit(circuit_id: int, db: Session = Depends(get_db)):
    circuit = db.query(models.Circuit).filter(models.Circuit.id == circuit_id).first()
    if not circuit:
        raise HTTPException(status_code=404, detail="Circuit not found")
    db.delete(circuit)
    db.commit()
    return {"deleted_id": circuit_id}

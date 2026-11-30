// generate_doc_phase2_2026-11-30.js – creates docs/Phase_2_2026-11-30_Progress_Guide.docx

const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ImageRun,
  ShadingType,
  AlignmentType,
} = require("docx");
const fs = require("fs");
const path = require("path");

const SCRATCH_DIR =
  "C:/Users/dell/.gemini/antigravity/brain/b8c76487-96c4-48d5-a19f-f240b5cbb45f/scratch";

function heading(text, level) {
  return new Paragraph({
    text,
    heading: level,
    spacing: { before: 260, after: 120 },
  });
}

function para(text, bold = false) {
  return new Paragraph({
    children: [new TextRun({ text, bold, size: 22 })],
    spacing: { after: 100 },
  });
}

function bullet(title, desc) {
  return new Paragraph({
    bullet: { level: 0 },
    children: [
      new TextRun({ text: title + ": ", bold: true, size: 22 }),
      new TextRun({ text: desc, size: 22 }),
    ],
    spacing: { after: 80 },
  });
}

function codeBlock(code) {
  const lines = code.split("\n");
  const runs = lines.map(
    (line, idx) =>
      new TextRun({
        text: line,
        font: "Consolas",
        size: 18,
        break: idx > 0 ? 1 : 0,
      })
  );
  return new Paragraph({
    children: runs,
    shading: { type: ShadingType.CLEAR, fill: "F3F4F6" },
    spacing: { before: 80, after: 140 },
  });
}

function makeTable(headers, rows) {
  const border = { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    children: headers.map(
      (h) =>
        new TableCell({
          borders,
          shading: { type: ShadingType.CLEAR, fill: "E2E8F0" },
          children: [
            new Paragraph({
              children: [new TextRun({ text: h, bold: true, size: 20 })],
            }),
          ],
        })
    ),
  });

  const bodyRows = rows.map(
    (r) =>
      new TableRow({
        children: r.map(
          (cell) =>
            new TableCell({
              borders,
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cell, size: 20 })],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...bodyRows],
  });
}

function embedImage(imgPath, width, height) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 160 },
    children: [
      new ImageRun({
        data: fs.readFileSync(imgPath),
        transformation: { width, height },
        type: "png",
      }),
    ],
  });
}

async function main() {
  const children = [];

  children.push(
    heading("Phase 2.1 Progress Guide – FastAPI, PostgreSQL CRUD & Swagger UI (2026-11-30)", HeadingLevel.TITLE)
  );
  children.push(
    para("Date: 2026-11-30 (IST / UTC+5:30) | Workspace: D:\\Protifolo\\MLOPS | Service: mlops-fastapi (:8000)", true)
  );
  children.push(
    para(
      "This document explains everything built, wired, and tested in Phase 2.1: the FastAPI microservice, SQLAlchemy PostgreSQL ORM, Pydantic validation schemas, Nginx reverse-proxy routing, live CRUD test results, and real troubleshooting steps."
    )
  );

  // 1. Visual Workflow
  children.push(heading("1. Phase 2.1 Workflow Overview", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase2_1_today_2026-11-30.png"), 620, 239));

  // 2. Code + Line-by-Line Explanation
  children.push(heading("2. FastAPI Microservice Code & Line-by-Line Explanation", HeadingLevel.HEADING_1));

  children.push(heading("2.1 api/fastapi_app/requirements.txt", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`fastapi==0.115.6
uvicorn[standard]==0.32.1
sqlalchemy==2.0.36
psycopg2-binary==2.9.10
pydantic==2.10.3`)
  );

  children.push(heading("2.2 api/fastapi_app/database.py (PostgreSQL Connection)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

PG_USER = os.getenv("POSTGRES_USER", "mlops_user")
PG_PASSWORD = os.getenv("POSTGRES_PASSWORD", "mlops_pwd")
PG_HOST = os.getenv("POSTGRES_HOST", "mlops-postgres")
PG_PORT = os.getenv("POSTGRES_PORT", "5432")
PG_DB = os.getenv("POSTGRES_DB", "mlops")

DATABASE_URL = f"postgresql+psycopg2://{PG_USER}:{PG_PASSWORD}@{PG_HOST}:{PG_PORT}/{PG_DB}"

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()`)
  );
  children.push(
    makeTable(
      ["Component", "What It Does", "Why It Matters"],
      [
        ["os.getenv(...)", "Reads PostgreSQL credentials injected by Docker Compose from .env.", "Zero hardcoded passwords in Python code."],
        ["pool_pre_ping=True", "Tests the DB connection before running a query.", "Prevents stale connection errors if Postgres restarts."],
        ["get_db() with yield/finally", "Opens a DB session per request and always closes it afterward.", "Prevents DB connection leaks under load."],
      ]
    )
  );

  children.push(heading("2.3 api/fastapi_app/models.py (SQLAlchemy Table)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`from sqlalchemy import Column, Float, Integer, String
from database import Base

class Circuit(Base):
    __tablename__ = "circuits"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    latency_ms = Column(Float, nullable=False)
    packet_loss_pct = Column(Float, nullable=False)
    bandwidth_util_pct = Column(Float, nullable=False)
    status = Column(String(20), nullable=False, default="HEALTHY")`)
  );

  children.push(heading("2.4 api/fastapi_app/schemas.py (Pydantic Validation)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`from pydantic import BaseModel, ConfigDict, Field

class CircuitBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, examples=["mumbai-core-01"])
    latency_ms: float = Field(..., ge=0, examples=[18.5])
    packet_loss_pct: float = Field(..., ge=0, le=100, examples=[0.2])
    bandwidth_util_pct: float = Field(..., ge=0, le=100, examples=[45.0])
    status: str = Field(default="HEALTHY", max_length=20, examples=["HEALTHY"])

class CircuitCreate(CircuitBase):
    pass

class CircuitUpdate(CircuitBase):
    pass

class CircuitOut(CircuitBase):
    id: int
    model_config = ConfigDict(from_attributes=True)`)
  );
  children.push(
    para("Why Pydantic: Invalid inputs (e.g., negative latency or packet_loss_pct > 100) are automatically rejected with HTTP 422 before touching PostgreSQL.")
  );

  children.push(heading("2.5 api/fastapi_app/main.py (CRUD Endpoints & Swagger)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`from contextlib import asynccontextmanager
from typing import List
from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session
import models, schemas
from database import Base, engine, get_db

@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="MLOps Circuit CRUD API",
    version="1.0.0",
    root_path="/fastapi",
    lifespan=lifespan,
)

@app.get("/health", tags=["Ops"])
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "service": "fastapi", "db": "connected"}

@app.post("/circuits", response_model=schemas.CircuitOut, status_code=status.HTTP_201_CREATED, tags=["Circuits"])
def create_circuit(payload: schemas.CircuitCreate, db: Session = Depends(get_db)):
    circuit = models.Circuit(**payload.model_dump())
    db.add(circuit); db.commit(); db.refresh(circuit)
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
    db.commit(); db.refresh(circuit)
    return circuit

@app.delete("/circuits/{circuit_id}", status_code=status.HTTP_200_OK, tags=["Circuits"])
def delete_circuit(circuit_id: int, db: Session = Depends(get_db)):
    circuit = db.query(models.Circuit).filter(models.Circuit.id == circuit_id).first()
    if not circuit:
        raise HTTPException(status_code=404, detail="Circuit not found")
    db.delete(circuit); db.commit()
    return {"deleted_id": circuit_id}`)
  );

  children.push(heading("2.6 Nginx & Docker Compose Wiring", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`# infra/nginx.conf
location /fastapi/ {
    proxy_pass http://mlops-fastapi:8000/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
}`)
  );

  // 3. Real Issues Encountered & Troubleshooting
  children.push(heading("3. Real Issues Encountered & Troubleshooting (Step 2.1)", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Issue Seen", "Root Cause", "Exact Fix"],
      [
        [
          "Nginx returned 404 / 405 after adding /fastapi/",
          "mlops-nginx was already running and did not reload the bind-mounted infra/nginx.conf.",
          "Ran docker compose up -d --force-recreate nginx."
        ],
        [
          "curl.exe -d '{\"name\":...}' failed with JSON decode error",
          "Windows PowerShell stripped inner double quotes when passing JSON string to curl.exe.",
          "Used PowerShell Invoke-RestMethod with ConvertTo-Json (or Swagger UI / Postman)."
        ],
      ]
    )
  );

  // 4. Live Verified Test Results
  children.push(heading("4. Live Verified Test Results", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Operation", "Endpoint", "Verified Output"],
      [
        ["Health Check", "GET /fastapi/health", "{\"status\":\"ok\",\"service\":\"fastapi\",\"db\":\"connected\"}"],
        ["Create (POST)", "POST /fastapi/circuits", "{\"name\":\"mumbai-core-01\",\"latency_ms\":18.5,...,\"id\":1}"],
        ["Read (GET)", "GET /fastapi/circuits", "Returned id: 1 from PostgreSQL"],
        ["Update (PUT)", "PUT /fastapi/circuits/1", "{\"latency_ms\":52.0,\"status\":\"DEGRADED\",\"id\":1}"],
        ["Delete (DELETE)", "DELETE /fastapi/circuits/1", "{\"deleted_id\":1}"],
        ["Swagger UI", "GET /fastapi/docs", "Loaded Swagger UI pointing to /fastapi/openapi.json"],
      ]
    )
  );

  // 5. Step 2.2: pytest Unit Tests & CI/CD Integration
  children.push(heading("5. Step 2.2: pytest Unit Tests & CI/CD Integration", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Added isolated FastAPI unit tests in api/fastapi_app/tests/test_api.py using FastAPI TestClient and an in-memory SQLite dependency override (app.dependency_overrides[get_db]) so tests run fast in CI without needing an external database."
    )
  );
  children.push(
    makeTable(
      ["Test Case", "What It Verifies", "Expected Status"],
      [
        ["test_health", "GET /health endpoint responds cleanly", "200 OK"],
        ["test_create_circuit_validation_error", "Negative latency_ms is rejected by Pydantic", "422 Unprocessable Entity"],
        ["test_crud_lifecycle", "Full POST -> GET -> PUT -> DELETE -> GET (404) lifecycle", "201, 200, 200, 200, 404"],
      ]
    )
  );
  children.push(
    bullet("CI/CD Integration", "Updated .github/workflows/ci.yml (docker compose exec -T fastapi pytest -v + /fastapi/health check) and Jenkinsfile (builds mlops-fastapi and runs pytest -v inside the built image).")
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_2_2026-11-30_Progress_Guide.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 2.1 guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 2.1 docx:", err);
  process.exit(1);
});

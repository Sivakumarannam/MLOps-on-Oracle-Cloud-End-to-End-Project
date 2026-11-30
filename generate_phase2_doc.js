// generate_phase2_doc.js – creates docs/Phase_2_FastAPI_Django_Swagger_CRUD_and_Microservices.docx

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

  // Title
  children.push(
    heading("Phase 2: FastAPI, Django, Swagger UI, CRUD & Microservices", HeadingLevel.TITLE)
  );
  children.push(
    para("Prepared on: 2026-11-30 | Project: D:\\Protifolo\\MLOPS | Prerequisite: Phase 0 & Phase 1 Complete", true)
  );
  children.push(
    para(
      "This document is the complete Phase 2 blueprint before we write the code hands-on. It explains how Flask, FastAPI, and Django fit together as modular microservices behind Nginx, how RESTful CRUD works with PostgreSQL & MySQL, how to test with Swagger UI and Postman, and what Ops Support monitors."
    )
  );

  // 1. Architecture Diagram
  children.push(heading("1. Phase 2 Microservices Architecture", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Instead of putting everything into one giant monolith, each capability runs in its own container and communicates over Docker's internal network. Nginx acts as the single API Gateway on port 80."
    )
  );
  children.push(embedImage(path.join(SCRATCH_DIR, "phase2_microservices_arch.png"), 620, 315));

  // 2. Flask vs FastAPI vs Django
  children.push(heading("2. Flask vs. FastAPI vs. Django (When to Use Each)", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Framework", "Strengths", "When TO Use", "When NOT to Use"],
      [
        [
          "FastAPI",
          "Async, ultra-fast, Pydantic validation, auto-generated Swagger UI (/docs) & OpenAPI JSON.",
          "Modern REST APIs, ML inference endpoints, microservices tested with Swagger & Postman.",
          "Full server-rendered websites with built-in admin dashboards."
        ],
        [
          "Flask",
          "Minimal, flexible, lightweight, zero boilerplate.",
          "Small utility APIs, quick prototypes, simple webhooks (like our /api/hello).",
          "Large APIs needing built-in schema validation and auto-docs without extra extensions."
        ],
        [
          "Django",
          "Batteries-included: ORM, Admin UI, Auth, Migrations out of the box.",
          "Back-office admin portals, user management, content-heavy monoliths.",
          "Tiny high-throughput inference microservices where startup time & RAM matter."
        ],
      ]
    )
  );

  // 3. CRUD & Swagger/Postman Workflow
  children.push(heading("3. RESTful CRUD, Swagger UI & Postman Workflow", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase2_crud_workflow.png"), 620, 207));
  children.push(
    makeTable(
      ["HTTP Method", "Endpoint", "Action", "Expected Status & Outcome"],
      [
        ["POST", "/fastapi/items", "Create a new circuit/metric item in PostgreSQL", "201 Created (or 422 if JSON types fail Pydantic validation)"],
        ["GET", "/fastapi/items", "List all stored items", "200 OK + JSON array"],
        ["GET", "/fastapi/items/{id}", "Fetch a single item by ID", "200 OK (or 404 Not Found if ID does not exist)"],
        ["PUT", "/fastapi/items/{id}", "Update an existing item", "200 OK (or 404 Not Found)"],
        ["DELETE", "/fastapi/items/{id}", "Delete an item from DB", "200 OK / 204 No Content"],
        ["GET", "/fastapi/docs", "Interactive Swagger UI", "200 OK (requires Nginx root_path / proxy headers)"],
      ]
    )
  );

  // 4. Required vs Optional & Possible Failure Outcomes
  children.push(heading("4. Basic to Advanced: Required vs. Optional & Troubleshooting", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Component / Setting", "If Missing: Required or Optional?", "Possible Failure / Outcome"],
      [
        [
          "Pydantic BaseModel schemas",
          "Required in FastAPI for request validation & Swagger docs.",
          "Without it, invalid types hit the DB and cause 500 Internal Server Error instead of clean 422."
        ],
        [
          "SQLAlchemy + psycopg2-binary",
          "Required for FastAPI to talk to PostgreSQL.",
          "ModuleNotFoundError or cannot connect to mlops-postgres:5432."
        ],
        [
          "Nginx location /fastapi/ + root_path='/fastapi'",
          "Required for Swagger UI (/fastapi/docs) behind Nginx.",
          "Swagger UI loads blank page because it tries to fetch /openapi.json instead of /fastapi/openapi.json."
        ],
        [
          "Postman Collection / Swagger UI",
          "Both are optional if using curl, but using BOTH is best practice.",
          "Swagger tests interactively in browser; Postman saves reusable automated test suites."
        ],
        [
          "Django Admin module",
          "Optional microservice module (can add after FastAPI CRUD works).",
          "Core FastAPI & Flask APIs work independently even if Django container is stopped."
        ],
      ]
    )
  );

  // 5. Ops Support Responsibilities in Phase 2
  children.push(heading("5. What Ops Support Does in Phase 2", HeadingLevel.HEADING_1));
  children.push(bullet("1. Health & Readiness Checks", "Add /health endpoint to FastAPI (checking PostgreSQL SELECT 1) and monitor it with scripts/health_check.sh."));
  children.push(bullet("2. Database Connection Pool & Backups", "Ensure SQLAlchemy closes sessions cleanly (pool_pre_ping=True) and run scheduled pg_dump / mysqldump backups."));
  children.push(bullet("3. CI Integration", "Extend .github/workflows/ci.yml and Jenkinsfile with pytest API tests (200, 201, 404, 422) and build mlops-fastapi."));
  children.push(bullet("4. Error Triage", "Inspect docker logs mlops-fastapi and mlops-nginx whenever 422 (bad client payload) or 502 (service down) spikes."));

  // 6. Hands-On Build Plan (Next Steps)
  children.push(heading("6. Phase 2 Hands-On Build Steps (What We Will Code Next)", HeadingLevel.HEADING_1));
  children.push(bullet("Step 2.1", "Create api/fastapi_app/ (main.py, models.py, database.py, requirements.txt, Dockerfile) with PostgreSQL CRUD + Swagger UI."));
  children.push(bullet("Step 2.2", "Add mlops-fastapi to docker-compose.yml and proxy /fastapi/ in infra/nginx.conf."));
  children.push(bullet("Step 2.3", "Test live CRUD via Swagger UI (http://localhost/fastapi/docs) and Postman (export OpenAPI JSON)."));
  children.push(bullet("Step 2.4", "Add pytest unit tests and update GitHub Actions + Jenkinsfile to test & build both Flask and FastAPI."));
  children.push(bullet("Step 2.5 (Optional)", "Add a lightweight Django module (services/django_app/) or MySQL CRUD endpoint to compare all 3 Python frameworks."));

  children.push(heading("6.1 Preview: FastAPI Health & CRUD Skeleton", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="MLOps Circuit API", root_path="/fastapi")

class CircuitCreate(BaseModel):
    name: str
    latency_ms: float
    packet_loss_pct: float

@app.get("/health")
def health():
    return {"status": "ok", "service": "fastapi"}`)
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_2_FastAPI_Django_Swagger_CRUD_and_Microservices.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 2 guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 2 docx:", err);
  process.exit(1);
});

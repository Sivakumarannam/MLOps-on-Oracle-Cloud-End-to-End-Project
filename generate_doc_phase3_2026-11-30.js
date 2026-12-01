// generate_doc_phase3_2026-11-30.js – creates docs/Phase_3_2026-11-30_Progress_Guide.docx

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
    heading("Phase 3 Progress Guide – Prometheus, Grafana & /metrics (2026-11-30)", HeadingLevel.TITLE)
  );
  children.push(
    para("Date: 2026-11-30 (IST / UTC+5:30) | Workspace: D:\\Protifolo\\MLOPS | Stack: Prometheus (:9090) + Grafana (:3000)", true)
  );
  children.push(
    para(
      "This document records everything built, configured, and verified in Phase 3 (Steps 3.1 & 3.2): exposing /metrics on FastAPI and Flask, setting up Prometheus scrape targets and alert rules, auto-provisioning Grafana, and troubleshooting Grafana access."
    )
  );

  // 1. Visual Workflow
  children.push(heading("1. Phase 3.1 & 3.2 Workflow Overview", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase3_1_today_2026-11-30.png"), 620, 239));

  // 2. Code & Line-by-Line Explanation
  children.push(heading("2. Code & Configuration Changes", HeadingLevel.HEADING_1));

  children.push(heading("2.1 FastAPI Metrics (api/fastapi_app/main.py)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`from prometheus_fastapi_instrumentator import Instrumentator

app = FastAPI(
    title="MLOps Circuit CRUD API",
    version="1.0.0",
    root_path="/fastapi",
    lifespan=lifespan,
)
Instrumentator().instrument(app).expose(app)`)
  );
  children.push(
    para("Why it matters: Automatically exposes /metrics (and /fastapi/metrics via Nginx) with request counts, HTTP status codes, and latency histogram buckets for p95 calculation.")
  );

  children.push(heading("2.2 Flask Metrics (api/flask_app/app.py)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`import time
from flask import Flask, jsonify
from prometheus_client import Counter, Histogram, make_wsgi_app
from werkzeug.middleware.dispatcher import DispatcherMiddleware

app = Flask(__name__)

FLASK_REQS = Counter("flask_requests_total", "Total Flask HTTP requests", ["endpoint"])
FLASK_LAT = Histogram("flask_request_latency_seconds", "Flask request latency", ["endpoint"])

@app.get("/hello")
def hello():
    start = time.time()
    FLASK_REQS.labels(endpoint="/hello").inc()
    res = jsonify(message="Hello from Flask on MLOps stack")
    FLASK_LAT.labels(endpoint="/hello").observe(time.time() - start)
    return res

app.wsgi_app = DispatcherMiddleware(app.wsgi_app, {"/metrics": make_wsgi_app()})`)
  );

  children.push(heading("2.3 Prometheus Config & Alerts (monitoring/prometheus.yml & alerts.yml)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`# monitoring/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/alerts.yml

scrape_configs:
  - job_name: "fastapi"
    static_configs:
      - targets: ["mlops-fastapi:8000"]

  - job_name: "flask"
    static_configs:
      - targets: ["mlops-flask:5000"]`)
  );
  children.push(
    codeBlock(`# monitoring/alerts.yml
groups:
  - name: mlops_api_alerts
    rules:
      - alert: FastAPIDown
        expr: up{job="fastapi"} == 0
        for: 1m
      - alert: FlaskDown
        expr: up{job="flask"} == 0
        for: 1m
      - alert: HighFastAPILatencyP95
        expr: histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le)) > 0.5
        for: 2m`)
  );

  children.push(heading("2.4 Monitoring Compose & Grafana Auto-Provisioning", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`# monitoring/docker-compose.monitoring.yml
services:
  prometheus:
    image: prom/prometheus:latest
    container_name: mlops-prometheus
    ports: ["9090:9090"]
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./alerts.yml:/etc/prometheus/alerts.yml:ro
      - prometheus_data:/prometheus
    networks: [mlops_default]

  grafana:
    image: grafana/grafana:latest
    container_name: mlops-grafana
    ports: ["3000:3000"]
    environment:
      GF_SECURITY_ADMIN_USER: admin
      GF_SECURITY_ADMIN_PASSWORD: \${GRAFANA_ADMIN_PASSWORD:-admin}
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/provisioning:/etc/grafana/provisioning:ro
    networks: [mlops_default]`)
  );

  // 3. Live Verified Results
  children.push(heading("3. Live Verified Test Results", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Check", "Target", "Verified Result"],
      [
        ["FastAPI /metrics", "http://localhost/fastapi/metrics", "Prometheus metrics active"],
        ["Flask /metrics", "http://localhost/api/metrics", "Prometheus metrics active"],
        ["Prometheus Targets", "http://localhost:9090/api/v1/targets", "[('fastapi', 'up'), ('flask', 'up')]"],
        ["Grafana Health", "http://localhost:3000/api/health", "database: ok (version 13.3.2)"],
        ["Grafana Login UI", "http://localhost:3000/login", "Returns full Grafana 13.3.2 login page"],
        ["FastAPI pytest", "docker compose exec -T fastapi pytest -v", "3 passed in 0.75s"],
      ]
    )
  );

  // 4. Troubleshooting
  children.push(heading("4. Troubleshooting Notes", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Symptom", "Cause", "Fix"],
      [
        [
          "Prometheus Targets show 'unknown' right after startup",
          "Checked before the first 15s scrape_interval completed.",
          "Wait 15 seconds and refresh http://localhost:9090/targets -> both show UP."
        ],
        [
          "Grafana UI not reachable at http://localhost/grafana",
          "Grafana is exposed directly on port 3000, not proxied under Nginx /grafana/ yet.",
          "Open http://localhost:3000 (login: admin / admin)."
        ],
      ]
    )
  );

  // 5. Step 3.3: Telegraf -> InfluxDB + Grafana Provisioning Fix
  children.push(heading("5. Step 3.3: Telegraf -> InfluxDB & Grafana UID Fix (2026-12-01)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Added Telegraf (monitoring/telegraf.conf) to collect host CPU, memory, disk, system, and TCP net_response latency probes (mlops-nginx:80 & mlops-fastapi:8000) and write them into mlops-influxdb (mlops_bucket). Auto-provisioned the InfluxDB Flux datasource in Grafana alongside Prometheus."
    )
  );
  children.push(
    makeTable(
      ["Item", "Issue / Action", "Verified Result"],
      [
        ["InfluxDB Token Sync", "Existing influxdb_data volume already had a generated token (401 on CLI).", "Retrieved active token via /api/v2/signin and saved in git-ignored .env."],
        ["Telegraf -> InfluxDB", "Configured [[outputs.influxdb_v2]] + [[inputs.net_response]] + SNMP template.", "InfluxDB mlops_bucket now receives cpu, disk, mem, net_response, and system."],
        ["Grafana Restart Loop", "RestartCount=169 due to 'Datasource provisioning error: data source not found' (UID mismatch in monitoring_grafana_data).", "Reset monitoring_grafana_data volume -> RestartCount=0; both Prometheus & InfluxDB + MLOps dashboard loaded."],
      ]
    )
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_3_2026-11-30_Progress_Guide.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 3 progress guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 3 progress docx:", err);
  process.exit(1);
});

// generate_phase3_doc.js – creates docs/Phase_3_Monitoring_Observability_and_Telemetry.docx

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
    heading("Phase 3: Monitoring, Observability & Telemetry Plan", HeadingLevel.TITLE)
  );
  children.push(
    para("Prepared on: 2026-11-30 | Project: D:\\Protifolo\\MLOPS | Prerequisite: Phase 0, 1 & 2 Complete", true)
  );
  children.push(
    para(
      "This document is the Phase 3 blueprint before we build the monitoring stack hands-on. It covers Prometheus, Grafana, Telegraf, InfluxDB, Alertmanager, SNMP/NetFlow telemetry, log aggregation, Ops Support actions, and troubleshooting."
    )
  );

  // 1. Architecture Diagram
  children.push(heading("1. Monitoring & Telemetry Architecture", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase3_monitoring_arch.png"), 620, 305));

  // 2. Alerting Workflow Diagram
  children.push(heading("2. Automated Alerting & Incident Response Workflow", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase3_alert_workflow.png"), 620, 196));

  // 3. Tool Comparison: When to Use vs When NOT to Use
  children.push(heading("3. Observability Tools: When to Use vs. When NOT to Use", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Tool", "Role", "When TO Use", "When NOT to Use"],
      [
        [
          "Prometheus (:9090)",
          "Pull-based metrics scraper + PromQL alert rules.",
          "App & Kubernetes metrics (RPS, latency, 5xx rate, pod CPU/RAM).",
          "Long-term raw event logs or high-cardinality user IDs."
        ],
        [
          "Grafana (:3000)",
          "Unified visualization & dashboarding UI.",
          "Plotting Prometheus + InfluxDB metrics on one screen with alerts.",
          "Storing metrics itself (Grafana only queries data sources)."
        ],
        [
          "Telegraf + InfluxDB (:8086)",
          "Push-based host & network telemetry (SNMP, NetFlow).",
          "Collecting Linux CPU/disk, router SNMP counters, and NetFlow traffic.",
          "Replacing relational databases (MySQL/Postgres) for CRUD state."
        ],
        [
          "Alertmanager (:9093)",
          "Routes, groups, and silences firing alerts.",
          "Sending Slack/Email notifications when Prometheus rules breach.",
          "Skip if only viewing dashboards manually without notifications."
        ],
        [
          "Kibana / Loki vs CloudWatch",
          "Log search & aggregation.",
          "Use Loki/Kibana locally/OCI (100% free); CloudWatch only if deployed on AWS.",
          "Do NOT pay for AWS CloudWatch when running on OCI or local Docker."
        ],
      ]
    )
  );

  // 4. Required vs Optional & Troubleshooting
  children.push(heading("4. Required vs. Optional & Common Failure Modes", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Component / Config", "Required or Optional?", "Possible Failure / How to Troubleshoot"],
      [
        [
          "/metrics endpoint in FastAPI & Flask",
          "Required for Prometheus app monitoring.",
          "Prometheus Targets page shows '404 Not Found' -> add prometheus-fastapi-instrumentator / prometheus_client."
        ],
        [
          "monitoring/prometheus.yml scrape_configs",
          "Required for Prometheus to know what to scrape.",
          "Target shows 'DOWN' -> check container DNS name (mlops-fastapi:8000) and shared Docker network."
        ],
        [
          "Grafana Provisioning (datasources.yml)",
          "Optional (can add in UI), but recommended as code.",
          "Grafana shows 'No Data' -> verify Prometheus URL http://mlops-prometheus:9090 inside Docker network."
        ],
        [
          "Telegraf (monitoring/telegraf.conf)",
          "Optional for API metrics, Required for host/SNMP/NetFlow.",
          "InfluxDB write 401 Unauthorized -> verify INFLUXDB_TOKEN / org / bucket."
        ],
      ]
    )
  );

  // 5. Ops Support Responsibilities in Phase 3
  children.push(heading("5. What Ops Support Does in Phase 3", HeadingLevel.HEADING_1));
  children.push(bullet("1. Dashboard Triage", "Watch Grafana panels (RPS, p95 latency, 5xx error rate, container CPU/RAM) during deployments."));
  children.push(bullet("2. Alert Tuning", "Adjust thresholds (e.g., API down > 1m, error rate > 5%) so real incidents page Ops without false-alarm fatigue."));
  children.push(bullet("3. Network Telemetry", "Inspect Telegraf + InfluxDB SNMP/NetFlow metrics for packet loss or bandwidth saturation."));
  children.push(bullet("4. Retention & Disk Hygiene", "Set Prometheus retention (--storage.tsdb.retention.time=15d) and InfluxDB retention policies so disks never fill up."));

  // 6. Hands-On Build Plan
  children.push(heading("6. Phase 3 Hands-On Build Plan (What We Will Code Next)", HeadingLevel.HEADING_1));
  children.push(bullet("Step 3.1", "Expose /metrics on FastAPI (prometheus-fastapi-instrumentator) and Flask (prometheus_client)."));
  children.push(bullet("Step 3.2", "Create monitoring/prometheus.yml + monitoring/alerts.yml and add Prometheus (:9090) & Grafana (:3000) to monitoring/docker-compose.monitoring.yml (or main compose)."));
  children.push(bullet("Step 3.3", "Auto-provision Grafana datasource & a starter MLOps Circuit API dashboard JSON."));
  children.push(bullet("Step 3.4", "Add Telegraf agent writing host metrics to your existing mlops-influxdb (:8086) and verify live graphs in Grafana."));

  children.push(heading("6.1 Preview: Prometheus Scrape Config (monitoring/prometheus.yml)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`global:
  scrape_interval: 15s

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

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_3_Monitoring_Observability_and_Telemetry.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 3 guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 3 docx:", err);
  process.exit(1);
});

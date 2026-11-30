// generate_next_phase_doc.js – creates docs/Phase_1_CICD_Artifact_Management_and_Ops_Support.docx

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
  const border = {
    style: BorderStyle.SINGLE,
    size: 1,
    color: "CBD5E1",
  };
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
    heading("Phase 1: CI/CD, Artifact Management & Ops Support Plan", HeadingLevel.TITLE)
  );
  children.push(
    para("Prepared on: 2026-11-27 | Project: D:\\Protifolo\\MLOPS | Prerequisite: Phase 0 (All 5 Containers Healthy)", true)
  );
  children.push(
    para(
      "Now that Phase 0 (MySQL, PostgreSQL, InfluxDB, Nginx, and Flask API) is tested and working locally and ready for OCI, this document defines Phase 1 in detail, explains Ops Support responsibilities, and maps out every upcoming phase."
    )
  );

  // 1. Phase 1 Workflow Diagram
  children.push(heading("1. Phase 1 Workflow & Ops Support Loop", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Phase 1 replaces manual SSH + docker compose build with an automated pipeline: every Git push is tested, scanned, packaged into a versioned container image, stored in Nexus/GHCR, deployed safely, and watched by Ops Support."
    )
  );
  children.push(embedImage(path.join(SCRATCH_DIR, "phase1_cicd_workflow.png"), 620, 305));

  // 2. Phase 1 Components (Basic -> Advanced)
  children.push(heading("2. Phase 1 Components: What We Will Build & How It Works", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Component", "Role in Phase 1", "If Missing: Required or Optional?", "Free Tooling Choice"],
      [
        [
          "GitHub Actions (.github/workflows/)",
          "Runs on every push/PR: lints Python/Perl, runs pytest, builds Docker image, deploys via SSH.",
          "Optional if Jenkins is used, but recommended for Git-native CI.",
          "GitHub Actions Free Tier (2,000 mins/month)."
        ],
        [
          "Jenkins (CI Server)",
          "Runs declarative Jenkinsfile pipelines (Checkout -> Test -> SonarQube -> Build -> Push -> Deploy).",
          "Optional if GitHub Actions handles everything, but essential for enterprise CI/CD learning.",
          "Self-hosted Jenkins LTS Docker image (Free)."
        ],
        [
          "SonarQube (Code Quality)",
          "Scans Python/Perl/JS for bugs, security vulnerabilities, and code smells before build.",
          "Optional (pipeline still builds without it), but prevents bad code reaching production.",
          "SonarQube Community Edition Docker image (Free)."
        ],
        [
          "Sonatype Nexus / GHCR",
          "Stores versioned Docker images and build artifacts so you can roll back to any prior tag.",
          "Required for safe rollbacks in production.",
          "Nexus OSS Docker image or GitHub Container Registry (Free)."
        ],
        [
          "Bash, Perl & Crontab Scripts",
          "Automates health checks, log rotation, DB dumps, and disk cleanup on Linux hosts.",
          "Required for Ops hygiene on long-running VMs.",
          "Native Linux Bash, Perl 5, and crontab (Free)."
        ],
      ]
    )
  );

  // 3. What Ops Support Does (Detailed)
  children.push(heading("3. What Ops Support Does (Day-to-Day & Incident Response)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Ops Support ensures the platform stays available, secure, and recoverable after code is deployed. Below are the exact tasks Ops Support performs across Phase 1 and all subsequent phases:"
    )
  );
  children.push(
    makeTable(
      ["Ops Responsibility", "Tools Used", "Concrete Actions Taken by Ops", "Outcome if Ignored"],
      [
        [
          "1. Health & Uptime Monitoring",
          "Prometheus, Grafana, curl, CloudWatch",
          "Scrape /metrics and /health endpoints every 15s; track HTTP 5xx rates, p95 latency, CPU/RAM.",
          "Outages go unnoticed until users complain."
        ],
        [
          "2. Network & Device Telemetry",
          "Telegraf, InfluxDB, SNMP, NetFlow",
          "Collect host interface stats, switch/router SNMP traps, and NetFlow traffic into InfluxDB.",
          "Blind to bandwidth saturation or packet loss."
        ],
        [
          "3. Log Aggregation & Triage",
          "Kibana, docker logs, kubectl logs",
          "Inspect container stderr/stdout, Nginx access/error logs, and DB slow-query logs during incidents.",
          "Cannot find root cause of 502/500 errors."
        ],
        [
          "4. Alerting & Escalation",
          "Alertmanager, Grafana Alerts, Slack/Email",
          "Fire alerts when API is down > 2m, latency > 500ms, disk > 85%, or pod OOMKilled.",
          "Silent disk-full crashes or cascading failures."
        ],
        [
          "5. Rollback & Recovery",
          "Nexus/GHCR tags, kubectl rollout undo",
          "Immediately revert deployment to previous known-good image tag when a release breaks.",
          "Extended production downtime during bad deploys."
        ],
        [
          "6. Scheduled Maintenance",
          "Bash, Perl, Crontab, K8s CronJobs",
          "Run nightly MySQL/PostgreSQL backups, prune unused Docker images, archive old logs.",
          "Disk fills up or data is lost permanently."
        ],
        [
          "7. Configuration & Patching",
          "Linux, Ansible, VCN Security Lists",
          "Patch Ubuntu packages, manage SSH keys, rotate Secrets, and enforce least-privilege firewall rules.",
          "Security breaches or configuration drift."
        ],
      ]
    )
  );

  // 4. All Upcoming Phases Roadmap
  children.push(heading("4. All Next Phases Covered (End-to-End Plan)", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "all_phases_ops_roadmap.png"), 620, 337));

  children.push(
    makeTable(
      ["Phase", "Title & Scope", "Key Technologies", "Ops Support Focus in This Phase"],
      [
        [
          "Phase 1 (Next)",
          "CI/CD, Artifact Management & Automation",
          "Jenkins, GitHub Actions, Nexus, SonarQube, Bash, Perl, Crontab",
          "Pipeline failure triage, artifact retention cleanup, automated cron backups."
        ],
        [
          "Phase 2",
          "APIs, CRUD & Microservices Architecture",
          "Flask, FastAPI, Django, Swagger UI, Postman, MySQL, PostgreSQL",
          "API endpoint health checks, DB connection pool tuning, schema migrations."
        ],
        [
          "Phase 3",
          "Observability, Logging & Network Telemetry",
          "Prometheus, Grafana, Kibana, Telegraf, InfluxDB, SNMP, NetFlow, CloudWatch",
          "Building dashboards, tuning alert thresholds to avoid alert fatigue."
        ],
        [
          "Phase 4",
          "Streaming & Telemetry Pipelines",
          "Apache Kafka, Zookeeper/KRaft, Python/Perl Producers, FastAPI Consumers",
          "Monitoring Kafka consumer lag, topic disk usage, dead-letter queues."
        ],
        [
          "Phase 5",
          "Kubernetes, Helm & Infrastructure Automation",
          "k3s / OCI OKE, Pods, Deployments, Services, ConfigMaps, Secrets, HPA, Ansible",
          "Pod OOMKilled/CrashLoopBackOff debugging, resource limits, rolling updates."
        ],
      ]
    )
  );

  // 5. Phase 1 Starter Blueprint (Preview)
  children.push(heading("5. Phase 1 Starter Blueprint (What We Will Build Next)", HeadingLevel.HEADING_1));
  children.push(bullet("1. ci/docker-compose.ci.yml", "Add Jenkins, Sonatype Nexus, and SonarQube containers (all free community images)."));
  children.push(bullet("2. .github/workflows/ci.yml", "Add automated lint (Python/Perl), pytest, and Docker build verification on every push."));
  children.push(bullet("3. scripts/health_check.sh & scripts/log_parser.pl", "Write Bash and Perl scripts scheduled via crontab to monitor endpoints and summarize errors."));
  children.push(bullet("4. Jenkinsfile", "Create a multi-stage Jenkins pipeline (Checkout -> Test -> SonarQube -> Build -> Push to Nexus -> Deploy)."));

  children.push(heading("5.1 Sample Ops Health-Check Script (scripts/health_check.sh)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`#!/usr/bin/env bash
set -euo pipefail
URL="\${1:-http://localhost/api/hello}"
STATUS=\$(curl -s -o /dev/null -w "%{http_code}" "\$URL")
if [ "\$STATUS" -ne 200 ]; then
  echo "[\$(date -Iseconds)] ALERT: \$URL returned HTTP \$STATUS" >&2
  exit 1
fi
echo "[\$(date -Iseconds)] OK: \$URL returned HTTP 200"`)
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_1_CICD_Artifact_Management_and_Ops_Support.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Next phase document written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating next phase docx:", err);
  process.exit(1);
});

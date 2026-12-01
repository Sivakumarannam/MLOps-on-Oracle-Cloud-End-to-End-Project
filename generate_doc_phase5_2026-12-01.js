// generate_doc_phase5_2026-12-01.js – creates/updates docs/Phase_5_2026-12-01_Progress_Guide.docx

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
    heading("Phase 5 Progress Guide – Frontend UI, Kubernetes, Helm & Ansible (2026-12-01)", HeadingLevel.TITLE)
  );
  children.push(
    para("Date: 2026-12-01 (IST / UTC+5:30) | Workspace: D:\\Protifolo\\MLOPS", true)
  );
  children.push(
    para(
      "This document tracks Phase 5 step by step: Step 5.1 (Custom HTML Dashboard), Step 5.2 (Kubernetes manifests in k8s/), and Step 5.3 (Helm chart + Ansible playbook)."
    )
  );

  // 1. Visual Workflow
  children.push(heading("1. Phase 5 Progress Workflow", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase5_today_2026-12-01.png"), 620, 228));

  // 2. Step 5.1: Custom HTML Dashboard
  children.push(heading("2. Step 5.1: Custom HTML Dashboard (infra/html/index.html)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Created a zero-dependency HTML/CSS/JS dashboard served by Nginx at http://localhost/. Because Nginx proxies /api/ and /fastapi/ on port 80, the frontend calls fetch('/fastapi/circuits') on the same origin with zero CORS issues."
    )
  );
  children.push(
    makeTable(
      ["UI Feature", "Backend Endpoint", "What It Does"],
      [
        ["Service Status Badges", "GET /api/hello & GET /fastapi/health", "Displays live UP/DOWN status for Flask, FastAPI, and PostgreSQL."],
        ["Sample Healthy / Risky Buttons", "Client-side JS helper", "Populates realistic telecom circuit metrics in one click."],
        ["Save to PostgreSQL Form", "POST /fastapi/circuits", "Classifies HEALTHY vs DEGRADED and stores circuit in PostgreSQL."],
        ["Circuits Table + Delete", "GET & DELETE /fastapi/circuits", "Lists saved rows with status badges and one-click delete."],
        ["Quick Tool Links", "Port 80 / 3000 / 9090 / 8081", "Links directly to Swagger UI, Grafana, Prometheus, and Jenkins."],
      ]
    )
  );

  // 3. Step 5.2: Kubernetes Manifests (k8s/)
  children.push(heading("3. Step 5.2: Kubernetes Manifests (k8s/)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Created 8 Kubernetes YAML manifests under k8s/ covering Namespace, ConfigMap, Secret template, PostgreSQL, FastAPI (2 replicas + probes + resource limits), Flask, HPA (2-4 replicas), and Ingress."
    )
  );
  children.push(
    makeTable(
      ["File", "Kubernetes Kind(s)", "Purpose"],
      [
        ["k8s/00-namespace.yaml", "Namespace", "Creates isolated 'mlops' namespace."],
        ["k8s/01-configmap.yaml", "ConfigMap", "Non-sensitive DB host, port, and database name."],
        ["k8s/02-secret.example.yaml", "Secret (Template)", "Template for DB credentials (placeholders only; safe for Git)."],
        ["k8s/03-postgres.yaml", "Deployment + Service", "PostgreSQL 15 pod with ClusterIP service and memory/CPU limits."],
        ["k8s/04-fastapi.yaml", "Deployment + Service", "FastAPI (2 replicas, 100m/128Mi -> 500m/256Mi, /health probes)."],
        ["k8s/05-flask.yaml", "Deployment + Service", "Flask (1 replica, /hello probes, ClusterIP :5000)."],
        ["k8s/06-hpa.yaml", "HorizontalPodAutoscaler", "Auto-scales FastAPI 2 -> 4 replicas at 70% CPU."],
        ["k8s/07-ingress.yaml", "Ingress", "Routes /fastapi and /api to backend services."],
      ]
    )
  );
  children.push(
    codeBlock(`# Apply & verify on k3s / Kubernetes:
kubectl apply -f k8s/
kubectl get pods,svc,hpa -n mlops
kubectl rollout status deployment/mlops-fastapi -n mlops
kubectl rollout undo deployment/mlops-fastapi -n mlops   # instant rollback`)
  );

  // 4. Step 5.3: Helm Chart & Ansible Playbook
  children.push(heading("4. Step 5.3: Helm Chart & Ansible Playbook", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Packaged the FastAPI and Flask deployments/services into a reusable Helm chart (helm/mlops-chart/) and automated OCI Ubuntu VM provisioning (Docker, k3s, iptables, Git clone) using Ansible (infra/ansible/)."
    )
  );
  children.push(
    makeTable(
      ["Component", "Files Created", "Purpose"],
      [
        ["Helm Chart", "helm/mlops-chart/Chart.yaml, values.yaml, templates/*.yaml", "Templated K8s deployments & services with configurable replicas and resource limits."],
        ["Ansible Inventory", "infra/ansible/inventory.ini", "Defines OCI VM host (<OCI_PUBLIC_IP>), ubuntu user, and SSH key path."],
        ["Ansible Playbook", "infra/ansible/playbook.yml", "Installs Docker, enables iptables ports 80/443/6443, installs k3s, and clones repo."],
      ]
    )
  );
  children.push(
    codeBlock(`# Provision OCI VM with Ansible:
ansible-playbook -i infra/ansible/inventory.ini infra/ansible/playbook.yml

# Deploy or upgrade with Helm on k3s:
helm upgrade --install mlops ./helm/mlops-chart -n mlops --create-namespace`)
  );
  children.push(
    para("Phase 5 Status: All Phase 5 steps (5.1 Frontend UI, 5.2 k8s/ manifests, 5.3 Helm + Ansible) completed on 2026-12-01.", true)
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_5_2026-12-01_Progress_Guide.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 5 progress guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 5 progress docx:", err);
  process.exit(1);
});

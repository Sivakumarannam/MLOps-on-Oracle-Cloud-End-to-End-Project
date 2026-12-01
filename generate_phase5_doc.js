// generate_phase5_doc.js – creates docs/Phase_5_Kubernetes_Helm_Ansible_and_Frontend_UI.docx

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
    heading("Phase 5: Kubernetes, Helm, Ansible & Frontend Dashboard Plan", HeadingLevel.TITLE)
  );
  children.push(
    para("Prepared on: 2026-12-01 | Project: D:\\Protifolo\\MLOPS | Prerequisite: Phase 0-4 Complete", true)
  );
  children.push(
    para(
      "This document is the Phase 5 blueprint before we build the Kubernetes manifests, Helm chart, Ansible playbook, and the final custom HTML dashboard at http://localhost/."
    )
  );

  // 1. K8s Architecture Diagram
  children.push(heading("1. Kubernetes (k3s) & Frontend Architecture", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase5_k8s_arch.png"), 620, 305));

  // 2. Ansible & Deployment Flow
  children.push(heading("2. Ansible Provisioning & Helm Rollout Flow", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase5_ansible_deploy.png"), 620, 196));

  // 3. Kubernetes Objects Explained
  children.push(heading("3. Kubernetes Objects & When to Use Them", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["K8s Resource", "What It Does", "If Missing: Required or Optional?"],
      [
        ["Namespace (mlops)", "Isolates all MLOps pods/services from kube-system.", "Optional (defaults to 'default'), but best practice for clean separation."],
        ["Deployment", "Manages Pod replicas, rolling updates, and self-healing restarts.", "Required for stateless apps (Flask, FastAPI, Frontend)."],
        ["Service (ClusterIP)", "Provides a stable internal DNS name & IP across pod restarts.", "Required for Ingress and inter-service communication."],
        ["ConfigMap & Secret", "Injects non-sensitive settings (ConfigMap) and DB passwords (Secret) as env vars.", "Required to keep secrets out of Docker images."],
        ["Resource Limits & Probes", "Sets CPU/RAM limits (100m/128Mi -> 500m/256Mi) and /health liveness/readiness checks.", "Optional to start, Required in production to stop OOMKilled crashes."],
        ["HPA (HorizontalPodAutoscaler)", "Auto-scales FastAPI from 2 to 4 replicas when CPU > 70%.", "Optional on 1 GB VM; great for production load spikes."],
      ]
    )
  );

  // 4. Troubleshooting K8s & Ansible
  children.push(heading("4. Ops Support & Troubleshooting in Phase 5", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Pod / Cluster Issue", "Root Cause", "Ops Command & Fix"],
      [
        ["ImagePullBackOff", "Image is private or tag does not exist in GHCR/Docker Hub.", "kubectl describe pod <name> -> check image tag or add imagePullSecret."],
        ["CrashLoopBackOff", "App crashed on startup (missing env var or DB unreachable).", "kubectl logs <pod> -n mlops -> verify ConfigMap/Secret & DB service."],
        ["OOMKilled (Exit 137)", "Container exceeded memory limit.", "Raise resources.limits.memory slightly or reduce replicas; check kubectl top pods."],
        ["Bad Release Deployed", "New image returns 500 errors.", "Run kubectl rollout undo deployment/mlops-fastapi -n mlops."],
      ]
    )
  );

  // 5. Hands-On Build Plan
  children.push(heading("5. Phase 5 Hands-On Build Plan (What We Will Code Next)", HeadingLevel.HEADING_1));
  children.push(bullet("Step 5.1", "Create infra/html/index.html (custom Web Dashboard) and serve it via Nginx at http://localhost/ connected to /fastapi/circuits & /api/hello."));
  children.push(bullet("Step 5.2", "Create k8s/ manifests (namespace.yaml, configmap.yaml, secret.example.yaml, deployments, services, ingress.yaml, hpa.yaml)."));
  children.push(bullet("Step 5.3", "Create helm/mlops-chart/ (Chart.yaml, values.yaml, templates/) and infra/ansible/ (inventory.ini, playbook.yml)."));

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_5_Kubernetes_Helm_Ansible_and_Frontend_UI.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 5 guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 5 docx:", err);
  process.exit(1);
});

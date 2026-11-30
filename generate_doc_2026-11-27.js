// generate_doc_2026-11-27.js – creates a comprehensive .docx guide for 2026-11-27
// Preserves previous MLops_summary.docx and outputs docs/MLops_2026-11-27_complete_guide.docx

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
  const borders = {
    top: border,
    bottom: border,
    left: border,
    right: border,
  };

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
    heading("MLOps Platform – Complete Troubleshooting & Architecture Guide (2026-11-27)", HeadingLevel.TITLE)
  );
  children.push(para("Date: 2026-11-27 (IST / UTC+5:30) | Workspace: D:\\Protifolo\\MLOPS", true));
  children.push(
    para(
      "This document provides a complete basic-to-advanced breakdown of everything covered on 2026-11-27: architecture, end-to-end workflows, real issues encountered and how they were fixed, required vs. optional components, and possible failure outcomes."
    )
  );

  // 1. Topics Covered
  children.push(heading("1. What We Covered Today (2026-11-27)", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["#", "Topic", "Summary of Work"],
      [
        ["1", "Local Environment & Docker", "Installed/verified Docker Desktop, initialized Git repo, and launched MySQL 8.0, PostgreSQL 15, InfluxDB 2.7, and Nginx."],
        ["2", "Network & DB Inspection", "Verified host ports via netstat -ano (3306, 5432, 8086, 80) and inspected MySQL databases (information_schema, mlops, performance_schema)."],
        ["3", "Oracle Cloud (OCI) VM", "Created Always-Free VM (mlops-demo, VM.Standard.E2.1.Micro) and resolved missing Public IP using OCI Subnet / Reserved IP."],
        ["4", "Flask Microservice", "Created api/flask_app/app.py (/hello) and Dockerfile; integrated mlops-flask into docker-compose.yml and Nginx /api/ proxy."],
        ["5", "Code Audit & Fixes", "Identified and fixed YAML typos (contect -> context, -mysql -> - mysql), Nginx case-sensitivity (proxy_Set_header), and Dockerfile COPY syntax."],
        ["6", "Automated Documentation", "Built Node.js docx generator with embedded PNG architecture & workflow diagrams."],
      ]
    )
  );

  // 2. Architecture & Workflow Diagrams
  children.push(heading("2. Architecture & Workflow Diagrams", HeadingLevel.HEADING_1));
  children.push(para("High-Level Architecture (Client -> OCI VM -> Nginx -> Flask -> Databases):"));
  children.push(embedImage(path.join(SCRATCH_DIR, "arch_diagram.png"), 620, 383));
  children.push(para("End-to-End Development, Deployment & Live Request Workflow:"));
  children.push(embedImage(path.join(SCRATCH_DIR, "workflow_diagram.png"), 620, 293));

  // 3. Basic to Advanced: How It Works + Required vs Optional
  children.push(heading("3. Basic to Advanced: How Each Layer Works (Required vs. Optional)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Understanding what breaks the system if removed versus what is optional helps you debug faster in production."
    )
  );
  children.push(
    makeTable(
      ["Layer / Component", "How It Works (Basic -> Advanced)", "If NOT Present: Will It Work?", "Possible Outcome / Error"],
      [
        [
          "Docker Compose Network (mlops_default)",
          "Creates a virtual bridge network. Containers resolve each other by service/container name (e.g., mlops-flask, mlops-mysql) via Docker's embedded DNS.",
          "NO (Fails) if containers are on different networks.",
          "Nginx logs 'host not found in upstream mlops-flask' -> 502 Bad Gateway."
        ],
        [
          "Nginx Reverse Proxy (infra/nginx.conf)",
          "Listens on port 80. Routes / to static HTML and /api/ to http://mlops-flask:5000/ using proxy_pass.",
          "PARTIAL: Flask would need its own host port (5000:5000) exposed directly.",
          "Without /api/ location block, curl http://localhost/api/hello returns 404 Not Found."
        ],
        [
          "Flask App (app.py)",
          "Python web server listening on 0.0.0.0:5000. 0.0.0.0 binds all container interfaces so Nginx can reach it.",
          "NO for API routes; YES for static Nginx & DBs.",
          "If bound to 127.0.0.1 instead of 0.0.0.0, Nginx gets 'Connection refused' -> 502 Bad Gateway."
        ],
        [
          "depends_on in docker-compose.yml",
          "Controls container startup order (starts mysql before flask, and flask before nginx).",
          "YES (Usually works), but Flask may crash once if it queries MySQL before MySQL finishes booting.",
          "Transient 'Can't connect to MySQL server' on first request."
        ],
        [
          "version: '3.8' in docker-compose.yml",
          "Legacy Compose file schema version header.",
          "YES (Works fine without it). Compose v2 ignores it.",
          "Removing it eliminates the 'version is obsolete' warning."
        ],
        [
          "volumes (mysql_data, postgres_data, influxdb_data)",
          "Persists database files on host disk outside the container lifecycle.",
          "YES (Starts), but all data is LOST when containers are recreated.",
          "Empty database after docker compose down && up."
        ],
        [
          "OCI Public IP + VCN Security List (TCP 22, 80)",
          "Maps an internet-routable IPv4 to the VM's VNIC and permits inbound SSH (22) and HTTP (80).",
          "NO for external access; YES for local VM access only.",
          "Timeouts ('Failed to connect' / 'Connection timed out') from your laptop."
        ],
        [
          "Local Python .venv on Windows",
          "Provides IDE autocomplete and static analysis (Pyright/Pyrefly) on your host.",
          "YES (Docker still works!). Docker builds its own Python 3.12 environment inside the container.",
          "VS Code shows squiggly 'Cannot find module flask', even though Docker runs fine."
        ],
      ]
    )
  );

  // 4. Real Issues Encountered & Troubleshooting Process
  children.push(heading("4. Real Issues Encountered & How We Troubleshot Them", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["#", "Real Issue / Error Message", "Root Cause", "Troubleshooting & Exact Fix"],
      [
        [
          "1",
          "error mounting '.../infra/nginx.conf' to '/etc/nginx/nginx.conf': not a directory",
          "Docker creates a directory on the host if the bind-mount source file does not exist yet.",
          "Checked Get-ChildItem infra (Mode d-----), deleted the directory, created infra/nginx.conf as a file, and ran docker compose up -d --force-recreate nginx."
        ],
        [
          "2",
          "curl http://localhost/hello -> 404 Not Found",
          "infra/nginx.conf only had location / and no location /hello block.",
          "Added location /hello { default_type text/plain; return 200 ...; } and recreated the Nginx container."
        ],
        [
          "3",
          "OCI Instance created without Public IP",
          "Instance was launched in a subnet without public IP assignment enabled.",
          "Used OCI Console / Cloud Shell to move VNIC to a public subnet or attach a Reserved Public IP."
        ],
        [
          "4",
          "Dockerfile contained Compose YAML & MYSQL_HOOST typo",
          "docker-compose.yml service block was pasted into api/flask_app/Dockerfile.",
          "Replaced Dockerfile with FROM python:3.12-slim ... CMD [\"python\",\"app.py\"] and fixed MYSQL_HOST."
        ],
        [
          "5",
          "docker-compose.yml: 'contect: ./api/flask_app' & '-mysql'",
          "Typo in build key ('contect' instead of 'context') and missing space after YAML dash ('-mysql').",
          "Fixed to context: ./api/flask_app and - mysql."
        ],
        [
          "6",
          "nginx.conf Line 36: 'proxy_Set_header Connection \"\";'",
          "Nginx directives are case-sensitive; capital 'S' causes nginx -t to fail.",
          "Changed to lowercase proxy_set_header Connection \"\";."
        ],
        [
          "7",
          "Dockerfile Line 9: 'COPY app.py'",
          "Docker COPY requires both source and destination paths.",
          "Fixed to COPY app.py . (copies app.py into /app)."
        ],
        [
          "8",
          "Cannot find module 'flask' in VS Code (Pyrefly)",
          "VS Code was checking host Windows Python instead of the Docker container.",
          "Explained host vs. container Python; optional local .venv solves IDE warning without affecting Docker."
        ],
        [
          "9",
          "npm install docx -> ENOTFOUND registry.npmjs.org",
          "Sandboxed terminal has no internet access.",
          "Ran npm install docx --prefix d:\\Protifolo\\MLOPS outside the network sandbox."
        ],
      ]
    )
  );

  // 5. Possible Outcomes & Debugging Cheat Sheet
  children.push(heading("5. Possible Outcomes & Debugging Cheat Sheet", HeadingLevel.HEADING_1));
  children.push(bullet("200 OK + JSON", "{\"message\":\"Hello from Flask on MLOps stack\"} -> Full stack (Client -> Nginx -> Flask) is healthy."));
  children.push(bullet("502 Bad Gateway (Nginx)", "Nginx is running, but mlops-flask is stopped, crashed, or listening on 127.0.0.1. Check: docker logs mlops-flask."));
  children.push(bullet("404 Not Found (Nginx)", "URL path does not match location /api/ or Flask route. Note: proxy_pass http://mlops-flask:5000/; strips /api/ so /api/hello reaches Flask as /hello."));
  children.push(bullet("Connection Timed Out (OCI)", "OCI VCN Security List or Ubuntu iptables is blocking port 80. Verify Security List ingress rule for 0.0.0.0/0 TCP 80."));
  children.push(bullet("MySQL Access Denied / Connection Refused", "Verify MYSQL_HOST=mlops-mysql (inside Docker) or localhost (from host), and confirm mlops-mysql shows (healthy) in docker ps."));

  // 6. Corrected Code Reference
  children.push(heading("6. Corrected Configuration & Source Files", HeadingLevel.HEADING_1));

  children.push(heading("6.1 docker-compose.yml (Corrected)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`services:
  mysql:
    image: mysql:8.0
    container_name: mlops-mysql
    environment:
      MYSQL_ROOT_PASSWORD: \${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: \${MYSQL_DATABASE}
      MYSQL_USER: \${MYSQL_USER}
      MYSQL_PASSWORD: \${MYSQL_PASSWORD}
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 3

  postgres:
    image: postgres:15
    container_name: mlops-postgres
    environment:
      POSTGRES_USER: \${POSTGRES_USER}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: \${POSTGRES_DB}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "\${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 3

  influxdb:
    image: influxdb:2.7
    container_name: mlops-influxdb
    ports:
      - "8086:8086"
    volumes:
      - influxdb_data:/var/lib/influxdb2
    environment:
      DOCKER_INFLUXDB_INIT_MODE: setup
      DOCKER_INFLUXDB_INIT_USERNAME: \${INFLUXDB_USER}
      DOCKER_INFLUXDB_INIT_PASSWORD: \${INFLUXDB_PASSWORD}
      DOCKER_INFLUXDB_INIT_ORG: \${INFLUXDB_ORG}
      DOCKER_INFLUXDB_INIT_BUCKET: \${INFLUXDB_BUCKET}

  nginx:
    image: nginx:stable-alpine
    container_name: mlops-nginx
    ports:
      - "80:80"
    volumes:
      - ./infra/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - mysql
      - postgres
      - influxdb
      - flask

  flask:
    build:
      context: ./api/flask_app
    container_name: mlops-flask
    depends_on:
      - mysql
    environment:
      MYSQL_HOST: mlops-mysql
      MYSQL_USER: \${MYSQL_USER}
      MYSQL_PASSWORD: \${MYSQL_PASSWORD}
      MYSQL_DATABASE: \${MYSQL_DATABASE}

volumes:
  mysql_data:
  postgres_data:
  influxdb_data:`)
  );

  children.push(heading("6.2 infra/nginx.conf (Corrected)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`events {
    worker_connections 1024;
}

http {
    include       mime.types;
    default_type  application/octet-stream;
    sendfile        on;
    keepalive_timeout  65;

    server {
        listen 80;
        server_name localhost;

        location / {
            root   /usr/share/nginx/html;
            index  index.html index.htm;
        }

        location /hello {
            default_type text/plain;
            return 200 "Hello from Nginx!";
        }

        location /api/ {
            proxy_pass http://mlops-flask:5000/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_http_version 1.1;
            proxy_set_header Connection "";
        }
    }
}`)
  );

  children.push(heading("6.3 api/flask_app/Dockerfile (Corrected)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`# ---- Dockerfile for the Flask service ----
FROM python:3.12-slim
RUN pip install --no-cache-dir flask mysql-connector-python
WORKDIR /app
COPY app.py .
EXPOSE 5000
CMD ["python", "app.py"]`)
  );

  children.push(heading("6.4 api/flask_app/app.py", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`from flask import Flask, jsonify
import mysql.connector
import os

app = Flask(__name__)

@app.get("/hello")
def hello():
    return jsonify(message="Hello from Flask on MLOps stack")

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)`)
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/MLops_2026-11-27_complete_guide.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Document written successfully to " + outPath);
}

main().catch((err) => {
  console.error("Error generating docx:", err);
  process.exit(1);
});

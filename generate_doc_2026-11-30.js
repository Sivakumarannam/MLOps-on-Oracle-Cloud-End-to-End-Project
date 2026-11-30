// generate_doc_2026-11-30.js – creates/updates docs/Phase_1_2026-11-30_Progress_Guide.docx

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
    heading("Phase 1 Progress Guide – DevSecOps (.env) & Ops Scripts (2026-11-30)", HeadingLevel.TITLE)
  );
  children.push(
    para("Date: 2026-11-30 (IST / UTC+5:30) | Workspace: D:\\Protifolo\\MLOPS | Branch: feature/phase-0-flask-nginx", true)
  );
  children.push(
    para(
      "This document records everything completed on 2026-11-30: Phase 0 live verification, GitGuardian secret remediation using .env, and Phase 1 Step 1.2 (Bash & Python Ops automation scripts). Step 1.3A (GitHub Actions CI) will be appended to this same document once completed."
    )
  );

  // 1. Visual Workflow
  children.push(heading("1. Today's Workflow Overview (2026-11-30)", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase1_today_2026-11-30.png"), 620, 232));

  // 2. Phase 0 Verification & Cost Check
  children.push(heading("2. Pre-Phase 1 Verification & Free-Tier Confirmation", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Check", "Issue / Observation", "Resolution & Verified Result"],
      [
        ["Free-Tier Audit", "Confirmed 100% free tooling.", "Docker Desktop Personal, OCI Always Free, GitHub/Actions Free, Python, Bash, Prometheus/Grafana/Kafka OSS."],
        ["Docker Engine Check", "Initial check failed: dockerDesktopLinuxEngine pipe not found (Docker Desktop was stopped).", "Started Docker Desktop, ran docker compose up -d, all 5 containers started."],
        ["Live Endpoints & DBs", "Verified Nginx, Flask, MySQL, Postgres, InfluxDB.", "Nginx / (200), /hello (OK), /api/hello (JSON), InfluxDB /health (pass), MySQL alive, Postgres accepting connections."],
      ]
    )
  );

  // 3. Git PR + GitGuardian Secret Fix
  children.push(heading("3. Git PR Workflow & GitGuardian Secret Remediation", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Step", "What Happened", "Fix Applied"],
      [
        ["1. Created .gitignore", "node_modules/, .venv/, __pycache__/, and Word ~$ lock files were untracked.", "Added .gitignore excluding node_modules/, .venv/, .env, ~$*, *.pem, *.tfstate*."],
        ["2. Opened PR #1", "Pushed feature/phase-0-flask-nginx to GitHub.", "PR #1 opened against main."],
        ["3. GitGuardian Alert", "GitGuardian bot flagged hardcoded DB passwords in commit 440f54e.", "Created .env (git-ignored) + .env.example (committed), updated docker-compose.yml & generate_doc_2026-11-27.js to use ${...} vars."],
        ["4. Clean History", "Amending removes the secret from the PR diff.", "Ran git commit --amend --no-edit (9cdeb43) and git push --force-with-lease."],
      ]
    )
  );

  // 4. Phase 1 Step 1.2: Ops Automation Scripts
  children.push(heading("4. Phase 1 (Step 1.2): Bash & Python Ops Scripts", HeadingLevel.HEADING_1));

  children.push(heading("4.1 Bash Health Check (scripts/health_check.sh)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`#!/usr/bin/env bash
set -euo pipefail

URL="\${1:-http://localhost/api/hello}"
TIMESTAMP="\$(date +"%Y-%m-%d %H:%M:%S")"
HTTP_CODE="\$(curl -s -o /dev/null -w "%{http_code}" "\$URL" || echo "000")"

if [ "\$HTTP_CODE" -eq 200 ]; then
    echo "[\$TIMESTAMP] OK: \$URL returned HTTP \$HTTP_CODE"
    exit 0
else
    echo "[\$TIMESTAMP] ALERT: \$URL returned HTTP \$HTTP_CODE" >&2
    exit 1
fi`)
  );
  children.push(para("Live Output: [2026-11-30 13:40:29] OK: http://localhost/api/hello returned HTTP 200", true));
  children.push(
    makeTable(
      ["Line(s)", "Code", "What It Does & Why"],
      [
        ["1-2", "#!/usr/bin/env bash / set -euo pipefail", "Uses bash from PATH. Safety flags exit immediately on command failure (-e), undefined variable (-u), or failed pipe (-o pipefail)."],
        ["5", "URL=\"${1:-http://localhost/api/hello}\"", "Reads first CLI argument ($1), or defaults to http://localhost/api/hello if none is passed."],
        ["8", "TIMESTAMP=\"$(date +\"%Y-%m-%d %H:%M:%S\")\"", "Captures current timestamp so Ops logs show exact check time."],
        ["14", "HTTP_CODE=\"$(curl -s -o /dev/null -w \"%{http_code}\" \"$URL\" || echo \"000\")\"", "Calls URL silently (-s), discards body (-o /dev/null), prints HTTP status code, or falls back to 000 on connection failure."],
        ["17-23", "if [ \"$HTTP_CODE\" -eq 200 ]; then ... exit 0 else ... exit 1 fi", "Exits 0 on 200 OK; prints ALERT to stderr and exits 1 otherwise so Cron/CI detects failure."],
      ]
    )
  );

  children.push(heading("4.2 Python Log Parser (scripts/log_parser.py)", HeadingLevel.HEADING_2));
  children.push(
    para("Replaced the initial Perl script (log_parser.pl) with Python 3 standard library (re, sys) for cleaner maintainability across Windows and Linux.")
  );
  children.push(
    codeBlock(`#!/usr/bin/env python3
import re
import sys

STATUS_PATTERN = re.compile(r'"\\s+(\\d{3})\\s+')

def main() -> int:
    total = ok_2xx = err_4xx = err_5xx = 0
    for line in sys.stdin:
        match = STATUS_PATTERN.search(line)
        if not match:
            continue
        status = int(match.group(1))
        total += 1
        if 200 <= status < 300:
            ok_2xx += 1
        elif 400 <= status < 500:
            err_4xx += 1
        elif 500 <= status < 600:
            err_5xx += 1

    print("=== Nginx Access Log Summary ===")
    print(f"Total matched requests : {total}")
    print(f"2xx (Success)          : {ok_2xx}")
    print(f"4xx (Client errors)    : {err_4xx}")
    print(f"5xx (Server errors)    : {err_5xx}")
    return 1 if err_5xx > 0 else 0

if __name__ == "__main__":
    sys.exit(main())`)
  );
  children.push(para("Live Output (piped from docker logs mlops-nginx): Total matched requests: 5 | 2xx: 5 | 4xx: 0 | 5xx: 0", true));
  children.push(
    makeTable(
      ["Line(s)", "Code", "What It Does & Why"],
      [
        ["1-5", "#!/usr/bin/env python3 / import re, sys", "Runs with Python 3 and imports standard-library regex (re) and STDIN/exit support (sys)."],
        ["7", "STATUS_PATTERN = re.compile(r'\"\\s+(\\d{3})\\s+')", "Pre-compiles regex to extract the 3-digit HTTP status code after the request line in Nginx logs."],
        ["11-14", "total = ok_2xx = err_4xx = err_5xx = 0", "Initializes counters for total matched requests and 2xx/4xx/5xx status groups."],
        ["17-20", "for line in sys.stdin:", "Streams log lines one by one from STDIN (low RAM usage even on huge logs) and skips non-HTTP startup lines."],
        ["22-30", "status = int(match.group(1))", "Converts status code to int and increments ok_2xx, err_4xx, or err_5xx."],
        ["32-36", "print(...)", "Prints the Ops summary report."],
        ["39", "return 1 if err_5xx > 0 else 0", "Exits 1 if any 5xx server errors were found (triggering Cron/CI alerts), else 0."],
      ]
    )
  );

  children.push(heading("4.3 Crontab Scheduling (Linux / OCI VM)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`# Every 5 minutes: check API health
*/5 * * * * /home/ubuntu/mlops-demo/scripts/health_check.sh >> /var/log/mlops_health.log 2>&1

# Every hour: summarize Nginx logs with Python
0 * * * * docker logs --since 1h mlops-nginx 2>&1 | python3 /home/ubuntu/mlops-demo/scripts/log_parser.py >> /var/log/mlops_log_summary.log 2>&1`)
  );

  // 5. Step 1.3A: GitHub Actions CI
  children.push(heading("5. Step 1.3A: GitHub Actions CI (.github/workflows/ci.yml)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Added a free GitHub Actions workflow that runs on every push (main / feature/**) and pull request to main. It checks Python & Bash syntax, copies .env.example to .env so no real secrets are needed in CI, validates docker-compose.yml, builds & starts the stack, and runs scripts/health_check.sh as a live smoke test."
    )
  );
  children.push(
    codeBlock(`name: MLOps CI Pipeline
on:
  push:
    branches: [main, "feature/**"]
  pull_request:
    branches: [main]

jobs:
  lint-build-and-smoke-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Check Python & Bash syntax
        run: |
          python -m py_compile api/flask_app/app.py scripts/log_parser.py
          bash -n scripts/health_check.sh
      - name: Prepare CI .env and validate Docker Compose
        run: |
          cp .env.example .env
          docker compose config -q
      - name: Build and start Docker Compose stack
        run: docker compose up -d --build
      - name: Run Ops health_check.sh against Nginx -> Flask
        run: |
          chmod +x scripts/health_check.sh
          ./scripts/health_check.sh http://localhost/api/hello
      - name: Tear down containers
        if: always()
        run: docker compose down -v`)
  );
  children.push(para("Line-by-Line Walkthrough & Local CI Verification:", true));
  children.push(
    makeTable(
      ["Step / Key", "What It Does", "Why It Matters"],
      [
        ["on: push / pull_request", "Triggers automatically on pushes to main or feature/**, and PRs targeting main.", "Every PR is automatically tested before merging."],
        ["1-2. checkout & setup-python", "Clones the repository on a free ubuntu-latest runner and installs Python 3.12.", "Provides a clean, reproducible CI environment."],
        ["3. Syntax Checks", "Runs python -m py_compile (app.py, log_parser.py) and bash -n (health_check.sh).", "Catches syntax errors/typos before building Docker images."],
        ["4. .env.example -> .env + config -q", "Copies .env.example to .env in the runner and runs docker compose config -q.", "Validates all ${...} variables without exposing real secrets."],
        ["5-6. Build, Start & Smoke Test", "Runs docker compose up -d --build, then executes scripts/health_check.sh http://localhost/api/hello.", "Proves Nginx -> Flask actually responds HTTP 200 inside CI."],
        ["7. if: always() Tear Down", "Runs docker compose down -v even if an earlier step failed.", "Cleans up containers and volumes on the runner."],
      ]
    )
  );
  children.push(
    para("Local CI Checks Passed: python -m py_compile (exit 0) | bash -n OK | docker compose config -q (exit 0).", true)
  );

  // 6. Step 1.3B: Self-Hosted CI Stack (Jenkins, SonarQube, Nexus)
  children.push(heading("6. Step 1.3B: Self-Hosted CI Stack (ci/docker-compose.ci.yml & Jenkinsfile)", HeadingLevel.HEADING_1));
  children.push(
    para(
      "Created a 100% free self-hosted CI/CD and artifact management stack in ci/docker-compose.ci.yml alongside a 6-stage declarative Jenkinsfile."
    )
  );
  children.push(
    makeTable(
      ["Service", "Docker Image (Free)", "Host Port", "Role"],
      [
        ["mlops-jenkins", "jenkins/jenkins:lts-jdk17", "8081 (http://localhost:8081)", "Runs multi-stage CI/CD pipelines from Jenkinsfile"],
        ["mlops-sonarqube", "sonarqube:community", "9000 (http://localhost:9000)", "Static code quality and security vulnerability scanning"],
        ["mlops-nexus", "sonatype/nexus3", "8082 (http://localhost:8082)", "Private artifact and Docker image registry for rollbacks"],
      ]
    )
  );
  children.push(heading("6.1 Jenkinsfile (6-Stage Declarative Pipeline)", HeadingLevel.HEADING_2));
  children.push(
    makeTable(
      ["Stage", "Command / Action", "Purpose"],
      [
        ["1. Checkout", "checkout scm", "Pulls repository code for the branch/PR."],
        ["2. Syntax & Lint", "python3 -m py_compile ... & bash -n ...", "Catches Python and Bash syntax errors early."],
        ["3. SonarQube Scan", "Connects to mlops-sonarqube:9000", "Runs static code quality gate (optional until token configured)."],
        ["4. Build Docker Image", "docker build -t mlops-flask:<BUILD_NUMBER> ./api/flask_app", "Builds versioned Flask container image."],
        ["5. Smoke Test", "cp -n .env.example .env && docker compose config -q", "Validates Compose configuration without exposing real secrets."],
        ["6. Push Artifact (Nexus)", "Tag & push to localhost:8082", "Stores versioned build artifact in Nexus for safe rollback."],
      ]
    )
  );
  children.push(
    para("Phase 1 Status: All Phase 1 files and validations completed on 2026-11-30. Ready for Phase 2 (FastAPI + Swagger UI + CRUD).", true)
  );

  // 7. Jenkins, SonarQube & Nexus: How It Works, When to Use & Troubleshooting
  children.push(heading("7. Jenkins, SonarQube & Nexus: Usage, Architecture & Troubleshooting", HeadingLevel.HEADING_1));

  children.push(heading("7.1 How to Start & Unlock Jenkins", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`# 1. Build and start Jenkins (with Python 3 + Docker CLI via ci/Dockerfile.jenkins)
docker compose -f ci/docker-compose.ci.yml up -d --build jenkins

# 2. Get the initial admin password
docker exec mlops-jenkins cat /var/jenkins_home/secrets/initialAdminPassword

# 3. Open http://localhost:8081 -> Install suggested plugins -> Keep http://localhost:8081/ locally`)
  );
  children.push(
    para("Note: Keep Jenkins URL as http://localhost:8081/ while running locally. When moving to OCI Production, update it in Manage Jenkins -> System -> Jenkins Location.")
  );

  children.push(heading("7.2 How Jenkins Actually Works Under the Hood", HeadingLevel.HEADING_2));
  children.push(bullet("1. SCM Checkout", "Jenkins clones your GitHub repo into /var/jenkins_home/workspace/<job-name> and reads Jenkinsfile."));
  children.push(bullet("2. Docker Socket (/var/run/docker.sock)", "Mounting /var/run/docker.sock lets the Jenkins container run docker build and docker compose against your host Docker Engine."));
  children.push(bullet("3. Custom Image (ci/Dockerfile.jenkins)", "Extends jenkins/jenkins:lts-jdk17 with python3 and official docker + docker-compose binaries so all 6 stages run natively."));
  children.push(bullet("4. Persistent Volume (ci_jenkins_home)", "Stores jobs, plugins, users, and build logs across container rebuilds."));

  children.push(heading("7.3 When to Use vs. When NOT to Use", HeadingLevel.HEADING_2));
  children.push(
    makeTable(
      ["Tool", "When TO Use", "When NOT to Use"],
      [
        [
          "GitHub Actions",
          "Fast cloud CI on every push/PR; zero local RAM used; free 2,000 mins/month.",
          "Air-gapped private networks or heavy custom on-prem runners."
        ],
        [
          "Jenkins",
          "Enterprise/custom pipelines, full plugin control, self-hosted CI learning.",
          "Do NOT run on a 1 GB RAM OCI E2.1.Micro VM (needs ~1 GB+ RAM); run locally or on a larger node."
        ],
        [
          "SonarQube Community",
          "Static code analysis, bug/vulnerability scanning, quality gates before merge.",
          "Skip on low-RAM (<2 GB) VMs; run on-demand locally or on a dedicated CI server."
        ],
        [
          "Sonatype Nexus OSS",
          "Storing versioned Docker images & build artifacts for instant production rollbacks.",
          "Unnecessary for small demos if GitHub Container Registry (ghcr.io) already hosts your images."
        ],
      ]
    )
  );

  children.push(heading("7.4 Real Jenkins Errors & Exact Troubleshooting Steps", HeadingLevel.HEADING_2));
  children.push(
    makeTable(
      ["Error Seen in Jenkins", "Root Cause", "Exact Fix Applied"],
      [
        [
          "fatal: couldn't find remote ref refs/heads/master",
          "Jenkins defaults Branch Specifier to */master, but repo uses main and feature/phase-1-ci-and-scripts.",
          "Job -> Configure -> Branch Specifier -> set */feature/phase-1-ci-and-scripts (or */main after merge)."
        ],
        [
          "python3: not found (exit code 127)",
          "Official jenkins/jenkins:lts-jdk17 image is minimal Java-only without Python or Docker CLI.",
          "Created ci/Dockerfile.jenkins installing python3 and copying docker + docker-compose from docker:cli; rebuilt with --build."
        ],
        [
          "fatal: not in a git directory (after switching to user: root)",
          "Old @script/cache directories were owned by UID 1000 (jenkins), causing Git safe.directory/ownership mismatch.",
          "Ran git config --global --add safe.directory '*' and cleared /var/jenkins_home/caches/* and @script*."
        ],
        [
          "UI still shows old failure after rebuild",
          "Browser tab was viewing cached Build #1/#3 stage view.",
          "Verified /var/jenkins_home/jobs/mlops-pipeline/builds/2/log (Finished: SUCCESS) and refreshed browser."
        ],
      ]
    )
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_1_2026-11-30_Progress_Guide.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("2026-11-30 guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating docx:", err);
  process.exit(1);
});

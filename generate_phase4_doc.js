// generate_phase4_doc.js – creates docs/Phase_4_Apache_Kafka_Telemetry_Pipeline.docx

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
    heading("Phase 4: Apache Kafka Telemetry Pipeline Plan", HeadingLevel.TITLE)
  );
  children.push(
    para("Prepared on: 2026-12-01 | Project: D:\\Protifolo\\MLOPS | Prerequisite: Phase 0-3 Complete", true)
  );
  children.push(
    para(
      "This document is the Phase 4 blueprint before we build the streaming telemetry pipeline hands-on. It explains Apache Kafka (KRaft mode), producers, consumer groups, dual-sink writes (FastAPI/PostgreSQL + InfluxDB), when to use Kafka vs. direct HTTP, and Ops Support monitoring."
    )
  );

  // 1. Architecture Diagram
  children.push(heading("1. Kafka Telemetry Pipeline Architecture", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase4_kafka_arch.png"), 620, 272));

  // 2. Ops Workflow Diagram
  children.push(heading("2. Streaming & Ops Support Flow", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase4_ops_flow.png"), 620, 196));

  // 3. When to Use Kafka vs Direct HTTP
  children.push(heading("3. Kafka vs. Direct HTTP: When to Use & When NOT to Use", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Approach", "When TO Use", "When NOT to Use"],
      [
        [
          "Apache Kafka (KRaft)",
          "High-volume telemetry streams, decoupled microservices, replayable event logs, buffering during DB restarts.",
          "Simple synchronous request/response CRUD where the client needs an immediate DB ID back."
        ],
        [
          "KRaft Mode vs Zookeeper",
          "Always use KRaft for new Kafka clusters (single container, ~500 MB less RAM, no Zookeeper).",
          "Only use Zookeeper if maintaining legacy Kafka < 3.3 deployments."
        ],
        [
          "Direct HTTP (FastAPI)",
          "User-facing CRUD, Swagger UI, interactive predictions where immediate response is needed.",
          "Ingesting thousands of router/sensor events per second directly into DB."
        ],
      ]
    )
  );

  // 4. Required vs Optional & Troubleshooting
  children.push(heading("4. Required vs. Optional & Common Failure Modes", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Component / Setting", "Required or Optional?", "Possible Failure / Troubleshooting"],
      [
        [
          "KAFKA_ADVERTISED_LISTENERS",
          "Required for clients inside & outside Docker to connect.",
          "NoBrokersAvailable error -> set separate internal (mlops-kafka:9092) and external (localhost:9094) listeners."
        ],
        [
          "Consumer Group ID (group_id)",
          "Required for offset tracking and scaling consumers.",
          "Without group_id, consumer re-reads or misses messages on restart."
        ],
        [
          "Schema Registry / Avro",
          "Optional (JSON works cleanly for our telemetry pipeline).",
          "Skip on low-RAM setups to save ~512 MB RAM."
        ],
      ]
    )
  );

  // 5. Ops Support Responsibilities
  children.push(heading("5. What Ops Support Does in Phase 4", HeadingLevel.HEADING_1));
  children.push(bullet("1. Monitor Consumer Lag", "Run kafka-consumer-groups.sh --describe to ensure consumers keep up with producers."));
  children.push(bullet("2. Retention & Disk Limits", "Configure log.retention.hours=24 so Kafka topic segments never fill up VM disk."));
  children.push(bullet("3. Dead-Letter Handling", "Log malformed JSON payloads cleanly instead of crashing the consumer loop."));

  // 6. Hands-On Build Plan
  children.push(heading("6. Phase 4 Hands-On Build Plan (What We Will Code Next)", HeadingLevel.HEADING_1));
  children.push(bullet("Step 4.1", "Create kafka/docker-compose.kafka.yml running Apache Kafka in KRaft mode on mlops_default."));
  children.push(bullet("Step 4.2", "Create kafka/producer.py (publishes synthetic circuit telemetry to topic circuit-telemetry)."));
  children.push(bullet("Step 4.3", "Create kafka/consumer.py (consumes circuit-telemetry, posts to FastAPI /circuits, and writes metrics to InfluxDB)."));

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_4_Apache_Kafka_Telemetry_Pipeline.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 4 guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 4 docx:", err);
  process.exit(1);
});

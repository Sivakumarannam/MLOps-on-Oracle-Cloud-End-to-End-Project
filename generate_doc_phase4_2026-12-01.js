// generate_doc_phase4_2026-12-01.js – creates docs/Phase_4_2026-12-01_Progress_Guide.docx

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
    heading("Phase 4 Progress Guide – Apache Kafka Telemetry Pipeline (2026-12-01)", HeadingLevel.TITLE)
  );
  children.push(
    para("Date: 2026-12-01 (IST / UTC+5:30) | Workspace: D:\\Protifolo\\MLOPS | Stack: Kafka KRaft (:9092/:9094)", true)
  );
  children.push(
    para(
      "This document records everything built, configured, and tested in Phase 4: Apache Kafka in KRaft mode (no Zookeeper), synthetic telemetry Producer, dual-sink Consumer (FastAPI/PostgreSQL + InfluxDB), live verification outputs, and troubleshooting."
    )
  );

  // 1. Visual Workflow
  children.push(heading("1. Phase 4 Verified Workflow", HeadingLevel.HEADING_1));
  children.push(embedImage(path.join(SCRATCH_DIR, "phase4_today_2026-12-01.png"), 620, 228));

  // 2. Code & Explanations
  children.push(heading("2. Kafka Compose, Producer & Consumer Code", HeadingLevel.HEADING_1));

  children.push(heading("2.1 kafka/producer.py", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`producer = KafkaProducer(
    bootstrap_servers=BOOTSTRAP,
    value_serializer=lambda v: json.dumps(v).encode("utf-8"),
)
event = {
    "name": random.choice(CIRCUITS),
    "latency_ms": round(random.uniform(8.0, 95.0), 2),
    "packet_loss_pct": round(random.uniform(0.0, 4.5), 2),
    "bandwidth_util_pct": round(random.uniform(20.0, 95.0), 2),
}
producer.send(TOPIC, value=event)`)
  );

  children.push(heading("2.2 kafka/consumer.py (Dual Sink)", HeadingLevel.HEADING_2));
  children.push(
    codeBlock(`def classify_status(event: dict) -> str:
    if event["latency_ms"] > 50.0 or event["packet_loss_pct"] > 2.0:
        return "DEGRADED"
    return "HEALTHY"

# 1. Save structured circuit state to PostgreSQL via FastAPI
r = requests.post(FASTAPI_URL, json=payload, timeout=5)
r.raise_for_status()

# 2. Write time-series point to InfluxDB mlops_bucket
write_to_influx(payload)`)
  );

  // 3. Live Verified Results
  children.push(heading("3. Live Verified Test Results (5 Events)", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Stage", "Command / Target", "Verified Result"],
      [
        ["Producer", "docker exec mlops-kafka-consumer python producer.py --count 5 --interval 0.5", "Sent #1..#5 JSON events to circuit-telemetry"],
        ["Consumer", "docker logs mlops-kafka-consumer", "Processed #1..#5 -> id=4..8 (HEALTHY / DEGRADED)"],
        ["PostgreSQL", "GET http://localhost/fastapi/circuits", "Returned all 5 saved circuits (id 4-8)"],
        ["InfluxDB", "Flux query on mlops_bucket", "Confirmed circuit_telemetry points stored"],
      ]
    )
  );

  // 4. Troubleshooting
  children.push(heading("4. Troubleshooting Notes", HeadingLevel.HEADING_1));
  children.push(
    makeTable(
      ["Issue Seen", "Cause", "Resolution"],
      [
        [
          "NoBrokersAvailable on first second of startup",
          "kafka-consumer booted slightly faster than mlops-kafka KRaft broker.",
          "restart: unless-stopped automatically reconnected and processed all 5 events."
        ],
      ]
    )
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const outPath = "d:/Protifolo/MLOPS/docs/Phase_4_2026-12-01_Progress_Guide.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log("Phase 4 progress guide written to " + outPath);
}

main().catch((err) => {
  console.error("Error generating Phase 4 progress docx:", err);
  process.exit(1);
});

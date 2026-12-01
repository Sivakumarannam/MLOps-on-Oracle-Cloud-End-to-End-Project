#!/usr/bin/env python3
"""Consume circuit telemetry from Kafka and write to FastAPI (PostgreSQL) + InfluxDB."""

import argparse
import json
import os
import requests
from kafka import KafkaConsumer

BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP", "mlops-kafka:9092")
TOPIC = os.getenv("KAFKA_TOPIC", "circuit-telemetry")
GROUP_ID = os.getenv("KAFKA_GROUP_ID", "mlops-telemetry-group")
FASTAPI_URL = os.getenv("FASTAPI_URL", "http://mlops-fastapi:8000/circuits")
INFLUX_URL = os.getenv("INFLUX_URL", "http://mlops-influxdb:8086")
INFLUX_ORG = os.getenv("INFLUXDB_ORG", "mlops_org")
INFLUX_BUCKET = os.getenv("INFLUXDB_BUCKET", "mlops_bucket")
INFLUX_TOKEN = os.getenv("INFLUXDB_TOKEN", "")


def classify_status(event: dict) -> str:
    if event["latency_ms"] > 50.0 or event["packet_loss_pct"] > 2.0:
        return "DEGRADED"
    return "HEALTHY"


def write_to_influx(payload: dict) -> None:
    if not INFLUX_TOKEN:
        return
    line = (
        f"circuit_telemetry,name={payload['name']},status={payload['status']} "
        f"latency_ms={payload['latency_ms']},packet_loss_pct={payload['packet_loss_pct']},"
        f"bandwidth_util_pct={payload['bandwidth_util_pct']}"
    )
    resp = requests.post(
        f"{INFLUX_URL}/api/v2/write",
        params={"org": INFLUX_ORG, "bucket": INFLUX_BUCKET, "precision": "s"},
        headers={"Authorization": f"Token {INFLUX_TOKEN}", "Content-Type": "text/plain"},
        data=line,
        timeout=5,
    )
    resp.raise_for_status()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--max-messages", type=int, default=0, help="Stop after N messages (0 = continuous)")
    args = parser.parse_args()

    consumer = KafkaConsumer(
        TOPIC,
        bootstrap_servers=BOOTSTRAP,
        group_id=GROUP_ID,
        auto_offset_reset="earliest",
        enable_auto_commit=True,
        value_deserializer=lambda m: json.loads(m.decode("utf-8")),
    )

    processed = 0
    try:
        for msg in consumer:
            event = msg.value
            payload = {
                "name": event["name"],
                "latency_ms": float(event["latency_ms"]),
                "packet_loss_pct": float(event["packet_loss_pct"]),
                "bandwidth_util_pct": float(event["bandwidth_util_pct"]),
                "status": classify_status(event),
            }
            r = requests.post(FASTAPI_URL, json=payload, timeout=5)
            r.raise_for_status()
            write_to_influx(payload)

            processed += 1
            print(f"[Consumer] Processed #{processed} -> id={r.json()['id']} ({payload['status']})", flush=True)
            if args.max_messages > 0 and processed >= args.max_messages:
                break
    finally:
        consumer.close()


if __name__ == "__main__":
    main()

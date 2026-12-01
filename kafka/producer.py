#!/usr/bin/env python3
"""Publish synthetic telecom circuit telemetry events to Apache Kafka."""

import argparse
import json
import os
import random
import time
from kafka import KafkaProducer

BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP", "mlops-kafka:9092")
TOPIC = os.getenv("KAFKA_TOPIC", "circuit-telemetry")
CIRCUITS = ["mumbai-core-01", "delhi-edge-02", "blr-transit-03", "hyd-access-04"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--count", type=int, default=5, help="Messages to send (0 = infinite)")
    parser.add_argument("--interval", type=float, default=1.0, help="Seconds between messages")
    args = parser.parse_args()

    producer = KafkaProducer(
        bootstrap_servers=BOOTSTRAP,
        value_serializer=lambda v: json.dumps(v).encode("utf-8"),
    )

    sent = 0
    try:
        while args.count == 0 or sent < args.count:
            event = {
                "name": random.choice(CIRCUITS),
                "latency_ms": round(random.uniform(8.0, 95.0), 2),
                "packet_loss_pct": round(random.uniform(0.0, 4.5), 2),
                "bandwidth_util_pct": round(random.uniform(20.0, 95.0), 2),
            }
            producer.send(TOPIC, value=event)
            sent += 1
            print(f"[Producer] Sent #{sent} -> {event}", flush=True)
            if args.count == 0 or sent < args.count:
                time.sleep(args.interval)
        producer.flush()
    finally:
        producer.close()


if __name__ == "__main__":
    main()

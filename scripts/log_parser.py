#!/usr/bin/env python3
"""Parse Nginx access logs from STDIN and print an HTTP status summary."""

import re
import sys

STATUS_PATTERN = re.compile(r'"\s+(\d{3})\s+')


def main() -> int:
    total = 0
    ok_2xx = 0
    err_4xx = 0
    err_5xx = 0

    # Read log lines one by one from STDIN (e.g., piped from `docker logs mlops-nginx`)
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

    # Exit non-zero if any 5xx server errors were found (useful for Ops alerting)
    return 1 if err_5xx > 0 else 0


if __name__ == "__main__":
    sys.exit(main())

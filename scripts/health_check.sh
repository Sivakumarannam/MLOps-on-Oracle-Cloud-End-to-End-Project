#!/usr/bin/env bash
set -euo pipefail

# 1. Target URL (uses first argument, or defaults to http://localhost/api/hello)
URL="${1:-http://localhost/api/hello}"

# 2. Timestamp for clean Ops logging
TIMESTAMP="$(date +"%Y-%m-%d %H:%M:%S")"

# 3. Call the endpoint:
#    -s = silent (no progress bar)
#    -o /dev/null = discard response body
#    -w "%{http_code}" = print only the HTTP status code
HTTP_CODE="$(curl -s -o /dev/null -w "%{http_code}" "$URL" || echo "000")"

# 4. Check if HTTP status is 200 OK
if [ "$HTTP_CODE" -eq 200 ]; then
    echo "[$TIMESTAMP] OK: $URL returned HTTP $HTTP_CODE"
    exit 0
else
    echo "[$TIMESTAMP] ALERT: $URL returned HTTP $HTTP_CODE" >&2
    exit 1
fi

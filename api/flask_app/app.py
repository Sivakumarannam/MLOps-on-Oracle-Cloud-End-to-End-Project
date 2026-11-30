import time
from flask import Flask, jsonify
from prometheus_client import Counter, Histogram, make_wsgi_app
from werkzeug.middleware.dispatcher import DispatcherMiddleware

app = Flask(__name__)

FLASK_REQS = Counter("flask_requests_total", "Total Flask HTTP requests", ["endpoint"])
FLASK_LAT = Histogram("flask_request_latency_seconds", "Flask request latency", ["endpoint"])


@app.get("/hello")
def hello():
    start = time.time()
    FLASK_REQS.labels(endpoint="/hello").inc()
    res = jsonify(message="👋 Hello from Flask on MLOps stack")
    FLASK_LAT.labels(endpoint="/hello").observe(time.time() - start)
    return res


# Mount Prometheus /metrics endpoint alongside Flask
app.wsgi_app = DispatcherMiddleware(app.wsgi_app, {"/metrics": make_wsgi_app()})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)

# ---- Dockerfile for the Flask service ----

FROM python:3.12-slim

RUN pip install --no-cache-dir flask mysql-connector-python

WORKDIR /app

COPY app.py .

EXPOSE 5000

CMD ["python","app.py"]

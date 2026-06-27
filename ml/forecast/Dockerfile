FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY pyproject.toml .
COPY src/ src/
RUN pip install --no-cache-dir -e .

ENV TRINO_HOST=trino.trino.svc.cluster.local \
    TRINO_PORT=8080 \
    TRINO_USER=forecast

ENTRYPOINT ["python", "-m", "forecast.main"]

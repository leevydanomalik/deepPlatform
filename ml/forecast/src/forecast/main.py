"""Orchestrate load -> backtest -> forecast -> write for both metrics."""
import logging
import os
import time
from datetime import datetime, timezone

from . import loader, writer, forecaster
from .baseline import seasonal_naive

_log = logging.getLogger("forecast")

# (metric name, whether to log-transform before SARIMA)
_METRICS = (("revenue", True), ("orders", False))


def process_metric(series, log):
    try:
        mape = forecaster.backtest(series, holdout=12, log=log)
        df = forecaster.forecast(series, horizon=12, log=log)
        return df, "sarima", mape
    except Exception as exc:  # noqa: BLE001 - fall back, never crash a metric
        _log.warning("SARIMA failed (%s); using seasonal_naive", exc)
        df = seasonal_naive(series, horizon=12)
        return df, "seasonal_naive_fallback", float("nan")


def _load_with_retry(host, port, user, attempts=3):
    for i in range(attempts):
        try:
            return loader.load_monthly(host, port, user)
        except Exception as exc:  # noqa: BLE001
            if i == attempts - 1:
                raise
            wait = 2 ** i
            _log.warning("load failed (%s); retrying in %ss", exc, wait)
            time.sleep(wait)


def run():
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    host = os.environ["TRINO_HOST"]
    port = int(os.environ.get("TRINO_PORT", "8080"))
    user = os.environ.get("TRINO_USER", "forecast")
    generated_at = datetime.now(timezone.utc)

    series_by_metric = dict(zip(("revenue", "orders"),
                                _load_with_retry(host, port, user)))
    writer.ensure_objects(host, port, user)

    for metric, log_transform in _METRICS:
        df, model, mape = process_metric(series_by_metric[metric], log_transform)
        writer.write_forecast(df, metric, model, mape, generated_at, host, port, user)
        _log.info("wrote %s: model=%s mape=%s rows=%d", metric, model, mape, len(df))


if __name__ == "__main__":
    run()

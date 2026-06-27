import numpy as np
import pandas as pd
import pytest
from forecast import main


def _good_series(n=72):
    idx = pd.date_range("1990-01-01", periods=n, freq="MS")
    t = np.arange(n)
    return pd.Series(500 + 2 * t + 20 * np.sin(2 * np.pi * (t % 12) / 12),
                     index=idx, dtype=float)


def test_process_metric_uses_sarima_on_good_data():
    df, model, m = main.process_metric(_good_series(), log=False)
    assert model == "sarima"
    assert len(df) == 12
    assert np.isfinite(m)


def test_process_metric_falls_back_on_short_data():
    short = _good_series(n=15)  # below SARIMA's 24-month minimum
    df, model, m = main.process_metric(short, log=False)
    assert model == "seasonal_naive_fallback"
    assert len(df) == 12
    assert np.isnan(m)


def test_run_orchestrates_load_ensure_write(monkeypatch):
    calls = {"ensure": 0, "writes": []}

    def fake_load(host, port, user):
        return _good_series(), _good_series()

    def fake_ensure(host, port=8080, user="forecast"):
        calls["ensure"] += 1

    def fake_write(df, metric, model, mape, gen, host, port=8080, user="forecast"):
        calls["writes"].append((metric, model))

    monkeypatch.setenv("TRINO_HOST", "fake")
    monkeypatch.setattr(main.loader, "load_monthly", fake_load)
    monkeypatch.setattr(main.writer, "ensure_objects", fake_ensure)
    monkeypatch.setattr(main.writer, "write_forecast", fake_write)

    main.run()

    assert calls["ensure"] == 1
    metrics_written = {m for m, _ in calls["writes"]}
    assert metrics_written == {"revenue", "orders"}

import numpy as np
import pandas as pd
import pytest
from forecast.baseline import seasonal_naive


def _series(n_months, start="1990-01-01"):
    idx = pd.date_range(start, periods=n_months, freq="MS")
    # deterministic seasonal pattern: base 100 + month-of-year bump
    vals = [100 + (i % 12) * 10 for i in range(n_months)]
    return pd.Series(vals, index=idx, dtype=float)


def test_returns_horizon_rows_with_ordered_intervals():
    s = _series(36)
    out = seasonal_naive(s, horizon=12)
    assert len(out) == 12
    assert list(out.columns) == [
        "month", "yhat",
        "yhat_lower_80", "yhat_upper_80",
        "yhat_lower_95", "yhat_upper_95",
    ]
    assert (out["yhat_lower_95"] <= out["yhat_lower_80"]).all()
    assert (out["yhat_lower_80"] <= out["yhat"]).all()
    assert (out["yhat"] <= out["yhat_upper_80"]).all()
    assert (out["yhat_upper_80"] <= out["yhat_upper_95"]).all()


def test_first_forecast_month_follows_last_history_month():
    s = _series(36)  # last month is 1992-12-01
    out = seasonal_naive(s, horizon=12)
    assert out["month"].iloc[0] == pd.Timestamp("1993-01-01").date()


def test_flat_series_predicts_same_value_zero_spread():
    idx = pd.date_range("1990-01-01", periods=24, freq="MS")
    s = pd.Series([200.0] * 24, index=idx)
    out = seasonal_naive(s, horizon=12)
    assert np.allclose(out["yhat"], 200.0)
    assert np.allclose(out["yhat_lower_95"], 200.0)


def test_too_short_raises():
    with pytest.raises(ValueError):
        seasonal_naive(_series(10))

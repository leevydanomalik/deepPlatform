import numpy as np
import pandas as pd
import pytest
from forecast.forecaster import forecast, backtest


def _seasonal_series(n_months=72, start="1990-01-01", trend=2.0, amp=30.0):
    idx = pd.date_range(start, periods=n_months, freq="MS")
    t = np.arange(n_months)
    seasonal = amp * np.sin(2 * np.pi * (t % 12) / 12)
    vals = 500 + trend * t + seasonal
    return pd.Series(vals, index=idx, dtype=float)


def test_forecast_shape_and_interval_order():
    out = forecast(_seasonal_series(), horizon=12)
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


def test_forecast_first_month_follows_history():
    s = _seasonal_series(n_months=72, start="1990-01-01")  # last 1995-12-01
    out = forecast(s, horizon=12)
    assert out["month"].iloc[0] == pd.Timestamp("1996-01-01").date()


def test_log_forecast_stays_positive():
    s = _seasonal_series(amp=5.0)  # keep positive
    out = forecast(s, horizon=12, log=True)
    assert (out["yhat"] > 0).all()
    assert (out["yhat_lower_95"] > 0).all()


def test_too_short_raises():
    with pytest.raises(ValueError):
        forecast(_seasonal_series(n_months=18))


def test_backtest_returns_reasonable_mape():
    s = _seasonal_series(n_months=72)
    m = backtest(s, holdout=12)
    assert np.isfinite(m)
    assert m < 50.0  # clean synthetic series should be well within 50% MAPE

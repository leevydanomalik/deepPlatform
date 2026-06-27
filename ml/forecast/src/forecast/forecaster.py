"""SARIMA monthly forecaster with a small AICc model search."""
import warnings
import numpy as np
import pandas as pd
from statsmodels.tsa.statespace.sarimax import SARIMAX

from .metrics import mape

SEASON = 12
MIN_MONTHS = 24

_ORDERS = [(1, 1, 1), (0, 1, 1), (1, 1, 0)]
_SEASONAL_ORDERS = [(1, 1, 1, SEASON), (0, 1, 1, SEASON)]

_Z80 = 1.2816
_Z95 = 1.9600


def _fit_best(y: pd.Series):
    best = None
    for order in _ORDERS:
        for seasonal in _SEASONAL_ORDERS:
            try:
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore")
                    res = SARIMAX(
                        y, order=order, seasonal_order=seasonal,
                        enforce_stationarity=False,
                        enforce_invertibility=False,
                    ).fit(method='bfgs', disp=False)
                if best is None or res.aicc < best.aicc:
                    best = res
            except Exception:
                continue
    if best is None:
        raise RuntimeError("no SARIMA candidate converged")
    return best


def forecast(series: pd.Series, horizon: int = 12, log: bool = False) -> pd.DataFrame:
    s = series.astype(float)
    if len(s) < MIN_MONTHS:
        raise ValueError(f"SARIMA requires >= {MIN_MONTHS} months, got {len(s)}")

    y = np.log(s) if log else s
    res = _fit_best(y)

    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        fc = res.get_forecast(steps=horizon)
        mean = fc.predicted_mean
        se = fc.se_mean

    def inv(x):
        return np.exp(x) if log else x

    last_date = s.index[-1]
    months = [(last_date + pd.DateOffset(months=h)).date() for h in range(1, horizon + 1)]

    mean_a = np.asarray(mean)
    se_a = np.asarray(se)
    return pd.DataFrame({
        "month": months,
        "yhat": inv(mean_a),
        "yhat_lower_80": inv(mean_a - _Z80 * se_a),
        "yhat_upper_80": inv(mean_a + _Z80 * se_a),
        "yhat_lower_95": inv(mean_a - _Z95 * se_a),
        "yhat_upper_95": inv(mean_a + _Z95 * se_a),
    })


def backtest(series: pd.Series, holdout: int = 12, log: bool = False) -> float:
    train = series.iloc[:-holdout]
    test = series.iloc[-holdout:]
    try:
        out = forecast(train, horizon=holdout, log=log)
        return mape(test.to_numpy(), out["yhat"].to_numpy())
    except Exception:
        return float("nan")

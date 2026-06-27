"""Seasonal-naive forecast: fallback model and accuracy benchmark."""
import numpy as np
import pandas as pd

SEASON = 12
_Z80 = 1.2816
_Z95 = 1.9600


def seasonal_naive(series: pd.Series, horizon: int = 12) -> pd.DataFrame:
    s = series.astype(float)
    if len(s) < SEASON + 1:
        raise ValueError(
            f"seasonal_naive requires >= {SEASON + 1} months, got {len(s)}"
        )

    # Year-over-year growth from the last two full years when available.
    if len(s) >= 2 * SEASON:
        recent = s.iloc[-SEASON:].sum()
        prior = s.iloc[-2 * SEASON:-SEASON].sum()
        growth = recent / prior if prior > 0 else 1.0
    else:
        growth = 1.0

    # In-sample residuals of the seasonal-naive predictor for interval width.
    base = s.shift(SEASON) * growth
    resid = (s - base).dropna()
    sigma = float(resid.std(ddof=1)) if len(resid) > 1 else 0.0

    last_date = s.index[-1]
    rows = []
    for h in range(1, horizon + 1):
        month = last_date + pd.DateOffset(months=h)
        ref = month - pd.DateOffset(months=SEASON)
        ref_val = float(s.loc[ref]) if ref in s.index else float(s.iloc[-SEASON])
        yhat = ref_val * growth
        spread = sigma * np.sqrt(h)
        rows.append({
            "month": month.date(),
            "yhat": yhat,
            "yhat_lower_80": yhat - _Z80 * spread,
            "yhat_upper_80": yhat + _Z80 * spread,
            "yhat_lower_95": yhat - _Z95 * spread,
            "yhat_upper_95": yhat + _Z95 * spread,
        })
    return pd.DataFrame(rows)

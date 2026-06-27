import datetime as dt
import pandas as pd
import pytest
from forecast.loader import rows_to_series, MONTHLY_SQL


def test_rows_to_series_parses_and_sorts():
    rows = [
        (dt.date(1992, 2, 1), 200.0, 8),
        (dt.date(1992, 1, 1), 100.0, 5),
    ]
    rev, orders = rows_to_series(rows)
    assert list(rev.index) == [pd.Timestamp("1992-01-01"), pd.Timestamp("1992-02-01")]
    assert rev.iloc[0] == 100.0 and rev.iloc[1] == 200.0
    assert orders.iloc[0] == 5.0 and orders.iloc[1] == 8.0
    assert rev.dtype == float and orders.dtype == float


def test_monthly_sql_targets_daily_orders():
    assert "iceberg.dbt.daily_orders" in MONTHLY_SQL
    assert "date_trunc('month', orderdate)" in MONTHLY_SQL


def test_rows_to_series_raises_on_month_gap():
    rows = [
        (dt.date(1992, 1, 1), 100.0, 5),
        (dt.date(1992, 3, 1), 300.0, 9),  # Feb 1992 missing
    ]
    with pytest.raises(ValueError):
        rows_to_series(rows)

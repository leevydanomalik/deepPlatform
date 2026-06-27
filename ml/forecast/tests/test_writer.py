import datetime as dt
import math
import pandas as pd
from forecast.writer import build_insert_sql, CREATE_TABLE_SQL, CREATE_VIEW_SQL


def _df():
    return pd.DataFrame([{
        "month": dt.date(1999, 1, 1),
        "yhat": 1234.5,
        "yhat_lower_80": 1100.0, "yhat_upper_80": 1360.0,
        "yhat_lower_95": 1000.0, "yhat_upper_95": 1460.0,
    }])


def test_insert_sql_has_one_row_and_literals():
    gen = dt.datetime(2026, 6, 26, 2, 0, 0)
    sql = build_insert_sql(_df(), "revenue", "sarima", 7.5, gen)
    assert sql.startswith("INSERT INTO iceberg.dbt.forecast_monthly")
    assert "DATE '1999-01-01'" in sql
    assert "'revenue'" in sql and "'sarima'" in sql
    assert "1234.5" in sql
    assert "TIMESTAMP '2026-06-26 02:00:00.000000'" in sql
    assert "7.5" in sql
    # one VALUES tuple -> exactly one ")," boundary absent, one "(" group
    assert sql.count("DATE '1999-01-01'") == 1


def test_nan_mape_becomes_null():
    gen = dt.datetime(2026, 6, 26, 2, 0, 0)
    sql = build_insert_sql(_df(), "orders", "seasonal_naive_fallback", float("nan"), gen)
    assert ", NULL," in sql or ", NULL)" in sql
    assert "'seasonal_naive_fallback'" in sql


def test_inf_becomes_null():
    df = _df()
    df.loc[0, "yhat_upper_95"] = float("inf")
    sql = build_insert_sql(df, "revenue", "sarima", 7.5, dt.datetime(2026, 6, 26, 2, 0, 0))
    assert "inf" not in sql
    assert "NULL" in sql


def test_ddl_constants_reference_expected_objects():
    assert "CREATE TABLE IF NOT EXISTS iceberg.dbt.forecast_monthly" in CREATE_TABLE_SQL
    assert "CREATE OR REPLACE VIEW iceberg.dbt.forecast_vs_actual" in CREATE_VIEW_SQL
    assert "max(generated_at)" in CREATE_VIEW_SQL

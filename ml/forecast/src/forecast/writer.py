"""Append forecast batches to Iceberg via Trino, and manage table/view DDL."""
import math
from trino.dbapi import connect

CREATE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS iceberg.dbt.forecast_monthly (
  month DATE,
  metric VARCHAR,
  yhat DOUBLE,
  yhat_lower_80 DOUBLE,
  yhat_upper_80 DOUBLE,
  yhat_lower_95 DOUBLE,
  yhat_upper_95 DOUBLE,
  model VARCHAR,
  backtest_mape DOUBLE,
  generated_at TIMESTAMP(6)
)
""".strip()

# Actuals + the single latest forecast batch, in one long/tall shape for Superset.
CREATE_VIEW_SQL = """
CREATE OR REPLACE VIEW iceberg.dbt.forecast_vs_actual AS
WITH latest AS (
  SELECT max(generated_at) AS g FROM iceberg.dbt.forecast_monthly
)
SELECT CAST(date_trunc('month', orderdate) AS DATE) AS month,
       'revenue' AS metric,
       sum(revenue) AS value,
       CAST(NULL AS DOUBLE) AS yhat_lower_95,
       CAST(NULL AS DOUBLE) AS yhat_upper_95,
       'actual' AS kind
FROM iceberg.dbt.daily_orders GROUP BY 1
UNION ALL
SELECT CAST(date_trunc('month', orderdate) AS DATE),
       'orders', CAST(sum(orders) AS DOUBLE),
       CAST(NULL AS DOUBLE), CAST(NULL AS DOUBLE), 'actual'
FROM iceberg.dbt.daily_orders GROUP BY 1
UNION ALL
SELECT f.month, f.metric, f.yhat, f.yhat_lower_95, f.yhat_upper_95, 'forecast'
FROM iceberg.dbt.forecast_monthly f, latest
WHERE f.generated_at = latest.g
""".strip()

_COLS = (
    "month, metric, yhat, yhat_lower_80, yhat_upper_80, "
    "yhat_lower_95, yhat_upper_95, model, backtest_mape, generated_at"
)


def _num(x):
    if x is None or (isinstance(x, float) and (math.isnan(x) or math.isinf(x))):
        return "NULL"
    return repr(float(x))


def build_insert_sql(df, metric, model, backtest_mape, generated_at) -> str:
    ts = generated_at.strftime("%Y-%m-%d %H:%M:%S.%f")
    tuples = []
    for _, r in df.iterrows():
        tuples.append(
            "(DATE '{month}', '{metric}', {yhat}, {l80}, {u80}, {l95}, {u95}, "
            "'{model}', {mape}, TIMESTAMP '{ts}')".format(
                month=r["month"], metric=metric,
                yhat=_num(r["yhat"]),
                l80=_num(r["yhat_lower_80"]), u80=_num(r["yhat_upper_80"]),
                l95=_num(r["yhat_lower_95"]), u95=_num(r["yhat_upper_95"]),
                model=model, mape=_num(backtest_mape), ts=ts,
            )
        )
    return (
        f"INSERT INTO iceberg.dbt.forecast_monthly ({_COLS}) VALUES "
        + ",\n".join(tuples)
    )


def _execute(host, port, user, statements):
    conn = connect(host=host, port=port, user=user, catalog="iceberg", schema="dbt")
    try:
        cur = conn.cursor()
        for sql in statements:
            cur.execute(sql)
            cur.fetchall()
    finally:
        conn.close()


def ensure_objects(host, port=8080, user="forecast"):
    _execute(host, port, user, [CREATE_TABLE_SQL, CREATE_VIEW_SQL])


def write_forecast(df, metric, model, backtest_mape, generated_at,
                   host, port=8080, user="forecast"):
    sql = build_insert_sql(df, metric, model, backtest_mape, generated_at)
    _execute(host, port, user, [sql])

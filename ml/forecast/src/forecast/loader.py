"""Read monthly revenue/orders aggregates from Trino."""
import pandas as pd
from trino.dbapi import connect

MONTHLY_SQL = """
SELECT date_trunc('month', orderdate) AS month,
       sum(revenue) AS revenue,
       sum(orders)  AS orders
FROM iceberg.dbt.daily_orders
GROUP BY 1
ORDER BY 1
""".strip()


def rows_to_series(rows):
    """Parse (month, revenue, orders) rows into month-start-indexed float Series.

    Returns gap-free, month-start-indexed float Series (revenue, orders).
    Raises ValueError if the input has missing months.
    """
    df = pd.DataFrame(rows, columns=["month", "revenue", "orders"])
    df["month"] = pd.to_datetime(df["month"])
    df = df.set_index("month").sort_index().asfreq("MS")
    if df[["revenue", "orders"]].isna().any().any():
        raise ValueError("monthly series has gaps (missing months) after asfreq('MS'); fill upstream")
    return df["revenue"].astype(float), df["orders"].astype(float)


def load_monthly(host, port=8080, user="forecast"):
    conn = connect(host=host, port=port, user=user, catalog="iceberg", schema="dbt")
    try:
        cur = conn.cursor()
        cur.execute(MONTHLY_SQL)
        rows = cur.fetchall()
    finally:
        conn.close()
    return rows_to_series(rows)

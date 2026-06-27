import math
from forecast.metrics import mape


def test_perfect_prediction_is_zero():
    assert mape([100, 200], [100, 200]) == 0.0


def test_known_value():
    # |(-10)/100| + |(20)/200| = 0.1 + 0.1 -> mean 0.1 -> 10%
    assert math.isclose(mape([100, 200], [110, 180]), 10.0)


def test_skips_zero_actuals():
    assert math.isclose(mape([0, 100], [50, 110]), 10.0)


def test_all_zero_actuals_is_nan():
    assert math.isnan(mape([0, 0], [5, 5]))

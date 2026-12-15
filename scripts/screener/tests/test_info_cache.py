"""Yahoo sometimes answers every lookup with nothing (e.g. 401 Invalid Crumb on 2026-12-11).
Those empty answers must never replace good cached data or count as fresh."""
import json
import time

import pytest

from scripts.screener.data import info_cache

DAY = 86400
GOOD = {"industry": "Semiconductors", "sector": "Technology", "marketCap": 5e9, "quoteType": "EQUITY"}


@pytest.fixture
def run(tmp_path, monkeypatch, cfg):
    """run(cache, answer) -> (resulting cache, tickers looked up). answer: ticker -> info dict."""
    def _run(cache, answer, tickers=None):
        path = tmp_path / "c" / "info.json"
        info_cache.save(str(path), cache)
        asked = []

        class Ticker:
            def __init__(self, t):
                asked.append(t)
                self.info = answer(t)
        monkeypatch.setattr(info_cache.yf, "Ticker", Ticker)
        out = info_cache.refresh(str(path), tickers or list(cache), cfg, pause=0)
        assert json.loads(path.read_text()) == out
        return out, asked
    return _run


def entry(age_days, **over):
    return {**{k: None for k in info_cache.FIELDS}, **GOOD, "_ts": time.time() - age_days * DAY, **over}


def test_empty_answer_keeps_old_data_and_stays_due(run):
    old = entry(40)
    out, _ = run({"A": old}, lambda t: {})
    assert out["A"] == old


def test_empty_answer_for_new_ticker_is_not_cached(run):
    out, _ = run({}, lambda t: {"trailingPegRatio": None}, ["NEW"])
    assert "NEW" not in out


def test_blank_cached_entry_is_retried_even_if_recent(run):
    blank = {**{k: None for k in info_cache.FIELDS}, "_ts": time.time() - DAY}
    out, asked = run({"A": blank}, lambda t: GOOD)
    assert asked == ["A"] and out["A"]["industry"] == "Semiconductors"


def test_partial_answer_keeps_old_classification(run):
    out, _ = run({"A": entry(40)}, lambda t: {"quoteType": "EQUITY", "marketCap": 6e9})
    assert out["A"]["industry"] == "Semiconductors" and out["A"]["marketCap"] == 6e9


def test_stops_when_yahoo_keeps_returning_nothing(run):
    cache = {f"T{i}": entry(40) for i in range(100)}
    _, asked = run(cache, lambda t: {})
    assert len(asked) == info_cache.MAX_EMPTY_IN_A_ROW


def test_expired_entries_are_spread_over_runs_but_missing_ones_are_not(run, cfg):
    cap = cfg["universe"]["info_max_reverify_per_run"]
    cache = {f"T{i}": entry(40) for i in range(cap + 50)}
    new = [f"N{i}" for i in range(cap + 20)]
    _, asked = run(cache, lambda t: GOOD, list(cache) + new)
    assert set(new) <= set(asked) and len(asked) == len(new) + cap


def test_coverage_warning():
    good, blank = {"industry": "X"}, {"industry": None}
    assert info_cache.coverage_warning({"A": good, "B": good}, ["A", "B"]) is None
    assert "1 of 2" in info_cache.coverage_warning({"A": good, "B": blank}, ["A", "B"])

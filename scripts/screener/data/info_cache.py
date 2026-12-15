"""Cached yfinance `.info` subset: sector, industry, market cap, institutional ownership %.

The industry field (Yahoo's ~145 fine-grained industries, e.g. 'Semiconductors',
'Software - Infrastructure') is the industry-group key for indicator 1.
"""
import json
import os
import time
from datetime import datetime, timezone

import yfinance as yf

FIELDS = ["shortName", "longName", "sector", "industry", "marketCap", "heldPercentInstitutions",
          "sharesOutstanding", "floatShares", "quoteType"]
MAX_EMPTY_IN_A_ROW = 25      # this many empty answers running means Yahoo is refusing us, not odd tickers
MIN_COVERAGE = 0.9           # warn on the page when fewer stocks than this have an industry


def is_blank(entry):
    """True for a failed lookup. yfinance returns an almost empty dict, without raising, on e.g. a 401."""
    return not entry or not any(entry.get(k) for k in ("industry", "marketCap", "quoteType"))


def coverage_warning(cache, tickers):
    have = sum(bool((cache.get(t) or {}).get("industry")) for t in tickers)
    if not len(tickers) or have >= MIN_COVERAGE * len(tickers):
        return None
    return (f"Industry data is missing for {len(tickers) - have} of {len(tickers)} stocks (Yahoo lookups failed). "
            "Group strength and leader scores are incomplete and some stocks are not listed.")


def load(path):
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    return {}


def save(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(data, f, separators=(",", ":"), sort_keys=True)


def refresh(path, tickers, cfg, pause=0.5):
    """Fetch info for tickers that are missing or older than info_refresh_days, capped per run
    (the rest are picked up on later runs). Expired entries have their own, smaller cap so they
    don't all fall due on one day. An empty answer never replaces cached data, and the ticker
    stays due. Returns the full cache dict."""
    cache = load(path)
    max_age = cfg["universe"]["info_refresh_days"] * 86400
    now = datetime.now(timezone.utc).timestamp()
    missing = [t for t in tickers if is_blank(cache.get(t))]
    expired = [t for t in tickers if not is_blank(cache.get(t)) and now - cache[t].get("_ts", 0) > max_age]
    expired.sort(key=lambda t: cache[t].get("_ts", 0))            # oldest first
    stale = missing + expired[: cfg["universe"]["info_max_reverify_per_run"]]
    stale = stale[: cfg["universe"]["info_max_refresh_per_run"]]
    print(f"info cache: {len(cache)} cached, refreshing {len(stale)}")
    limited_in_a_row = empty_in_a_row = empty = 0
    for i, t in enumerate(stale):
        try:
            info = yf.Ticker(t).info or {}
            limited_in_a_row = 0
            if is_blank(info):
                empty += 1
                empty_in_a_row += 1
                if empty_in_a_row >= MAX_EMPTY_IN_A_ROW:
                    print(f"  Yahoo keeps returning nothing; stopping after {i + 1} lookups (the rest retry next run)")
                    break
            else:
                empty_in_a_row = 0
                old = cache.get(t) or {}
                cache[t] = {k: info.get(k) for k in FIELDS}
                for k in ("industry", "sector"):
                    cache[t][k] = cache[t][k] or old.get(k)
                cache[t]["_ts"] = now
        except Exception as e:
            if "Too Many Requests" in str(e) or "Rate limited" in str(e):
                limited_in_a_row += 1
                if limited_in_a_row >= 5:
                    print(f"  Yahoo rate limit persists; stopping after {i} lookups (the rest retry next run)")
                    break
                time.sleep(60 * limited_in_a_row)      # back off: 1, 2, 3, 4 minutes
            else:
                print(f"  info {t}: {e}")
                time.sleep(2)
        if i % 100 == 99:
            save(path, cache)
        time.sleep(pause)
    if empty:
        print(f"  {empty} lookups came back empty; kept the cached data for those")
    save(path, cache)
    return cache

from datetime import date, timedelta
from flask import Blueprint, request, jsonify

from . import queries
from .db import fetch_all, fetch_one

bp = Blueprint("api", __name__, url_prefix="/api")


def _params():
    today = date.today()
    default_from = today - timedelta(days=90)
    from_date = request.args.get("from") or default_from.isoformat()
    to_date   = request.args.get("to")   or today.isoformat()
    category  = request.args.get("category") or None
    return {"from_date": from_date, "to_date": to_date, "category": category}


def _to_floats(rows, fields=("revenue", "aov")):
    for r in rows:
        for f in fields:
            if f in r and r[f] is not None:
                r[f] = float(r[f])
    return rows


@bp.get("/kpis")
def kpis():
    row = fetch_one(queries.KPIS, _params()) or {}
    if "revenue" in row: row["revenue"] = float(row["revenue"] or 0)
    if "aov"     in row: row["aov"]     = float(row["aov"]     or 0)
    return jsonify(row)


@bp.get("/revenue/daily")
def daily():
    rows = fetch_all(queries.DAILY_REVENUE, _params())
    for r in rows:
        r["date"] = r["date"].isoformat()
        r["revenue"] = float(r["revenue"])
    return jsonify(rows)


@bp.get("/revenue/by-category")
def by_category():
    p = _params(); p.pop("category", None); p["category"] = None  # ignore filter for cross-cat view
    rows = fetch_all(queries.REVENUE_BY_CATEGORY, p)
    return jsonify(_to_floats(rows))


@bp.get("/revenue/top-customers")
def top_customers():
    p = _params()
    p["limit"] = int(request.args.get("limit", 5))
    rows = fetch_all(queries.TOP_CUSTOMERS, p)
    return jsonify(_to_floats(rows))


@bp.get("/categories")
def categories():
    rows = fetch_all(queries.CATEGORIES)
    return jsonify([r["category"] for r in rows])

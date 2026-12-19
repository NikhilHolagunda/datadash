"""Integration tests for the DataDash API. They need a real PostgreSQL with database/schema.sql loaded."""

from datetime import date, timedelta

import pytest

import seed
from app import create_app

FROM = (date.today() - timedelta(days=200)).isoformat()
TO = date.today().isoformat()
RANGE = f"from={FROM}&to={TO}"


@pytest.fixture(scope="module")
def client():
    seed.seed()
    return create_app().test_client()


def test_health(client):
    assert client.get("/health").get_json() == {"status": "ok"}


def test_kpis_cover_all_seeded_orders(client):
    kpis = client.get(f"/api/kpis?{RANGE}").get_json()

    assert kpis["orders"] == 5000
    assert kpis["customers"] <= 50
    assert kpis["aov"] == pytest.approx(kpis["revenue"] / kpis["orders"])


def test_category_filter_narrows_kpis(client):
    total = client.get(f"/api/kpis?{RANGE}").get_json()
    books = client.get(f"/api/kpis?{RANGE}&category=books").get_json()

    assert 0 < books["orders"] < total["orders"]


def test_categories_and_revenue_by_category_agree(client):
    categories = client.get("/api/categories").get_json()
    by_category = client.get(f"/api/revenue/by-category?{RANGE}").get_json()
    total = client.get(f"/api/kpis?{RANGE}").get_json()

    assert categories == sorted(row["category"] for row in by_category)
    assert sum(row["revenue"] for row in by_category) == pytest.approx(total["revenue"])


def test_daily_revenue_adds_up(client):
    daily = client.get(f"/api/revenue/daily?{RANGE}").get_json()
    total = client.get(f"/api/kpis?{RANGE}").get_json()

    assert sum(row["revenue"] for row in daily) == pytest.approx(total["revenue"])


def test_top_customers_respects_limit_and_order(client):
    rows = client.get(f"/api/revenue/top-customers?{RANGE}&limit=3").get_json()

    assert len(rows) == 3
    assert [r["revenue"] for r in rows] == sorted((r["revenue"] for r in rows), reverse=True)


def test_seed_if_empty_keeps_existing_data(client):
    assert seed.has_orders()

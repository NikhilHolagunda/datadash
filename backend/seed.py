"""Seed DataDash with realistic-feeling data.

Generates ~5,000 orders across ~50 customers and ~30 products spread over the last 180 days.
Idempotent-ish: clears the orders table before seeding to keep numbers consistent.

Run:
    python seed.py             # always reseed
    python seed.py --if-empty  # seed only when there are no orders yet (used by docker compose)
"""
import random
import sys
from datetime import date, timedelta
from app.db import get_conn

CATEGORIES = ["electronics", "grocery", "fitness", "stationery", "home", "books"]
FIRST = ["Nikhil", "Priya", "Aarav", "Maya", "Jordan", "Alex", "Sam", "Riya", "Tara", "Kai"]
LAST  = ["Holagunda", "Rao", "Patel", "Singh", "Khan", "Lee", "Smith", "Garcia", "Liu", "Mehta"]


def has_orders():
    with get_conn() as conn, conn.cursor() as cur:
        cur.execute("SELECT EXISTS (SELECT 1 FROM orders);")
        return cur.fetchone()[0]


def seed():
    random.seed(42)
    with get_conn() as conn, conn.cursor() as cur:
        cur.execute("TRUNCATE orders, products, customers RESTART IDENTITY CASCADE;")

        # customers
        customers = []
        for i in range(50):
            n = f"{random.choice(FIRST)} {random.choice(LAST)}"
            e = f"user{i}@example.com"
            cur.execute("INSERT INTO customers (name, email) VALUES (%s, %s) RETURNING id;", (n, e))
            customers.append(cur.fetchone()[0])

        # products
        products = []
        for i in range(30):
            cat = CATEGORIES[i % len(CATEGORIES)]
            name = f"{cat.capitalize()} item #{i+1}"
            price = round(random.uniform(5, 250), 2)
            cur.execute(
                "INSERT INTO products (name, category, price) VALUES (%s, %s, %s) RETURNING id, price;",
                (name, cat, price),
            )
            row = cur.fetchone()
            products.append((row[0], float(row[1])))

        # orders
        today = date.today()
        for _ in range(5000):
            d = today - timedelta(days=random.randint(0, 180))
            cust = random.choice(customers)
            pid, price = random.choice(products)
            qty = random.randint(1, 4)
            revenue = round(price * qty, 2)
            cur.execute(
                "INSERT INTO orders (customer_id, product_id, quantity, revenue, created_at) VALUES (%s,%s,%s,%s,%s);",
                (cust, pid, qty, revenue, d),
            )
        conn.commit()
    print("Seeded: 50 customers, 30 products, 5000 orders.")


if __name__ == "__main__":
    if "--if-empty" in sys.argv and has_orders():
        print("Data already there, skipping seed.")
    else:
        seed()

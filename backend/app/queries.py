"""SQL queries for the analytics endpoints.

All queries accept (from_date, to_date, category) where category may be None.
"""

KPIS = """
SELECT
    COALESCE(SUM(o.revenue), 0)        AS revenue,
    COUNT(*)                            AS orders,
    COALESCE(AVG(o.revenue), 0)        AS aov,
    COUNT(DISTINCT o.customer_id)       AS customers
FROM orders o
JOIN products p ON p.id = o.product_id
WHERE o.created_at BETWEEN %(from_date)s AND %(to_date)s
  AND (%(category)s::text IS NULL OR p.category = %(category)s::text);
"""

DAILY_REVENUE = """
SELECT o.created_at::date AS date, SUM(o.revenue) AS revenue
FROM orders o
JOIN products p ON p.id = o.product_id
WHERE o.created_at BETWEEN %(from_date)s AND %(to_date)s
  AND (%(category)s::text IS NULL OR p.category = %(category)s::text)
GROUP BY o.created_at::date
ORDER BY date;
"""

REVENUE_BY_CATEGORY = """
SELECT p.category, SUM(o.revenue) AS revenue
FROM orders o
JOIN products p ON p.id = o.product_id
WHERE o.created_at BETWEEN %(from_date)s AND %(to_date)s
GROUP BY p.category
ORDER BY revenue DESC;
"""

TOP_CUSTOMERS = """
SELECT c.name AS customer, SUM(o.revenue) AS revenue
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN products  p ON p.id = o.product_id
WHERE o.created_at BETWEEN %(from_date)s AND %(to_date)s
  AND (%(category)s::text IS NULL OR p.category = %(category)s::text)
GROUP BY c.id, c.name
ORDER BY revenue DESC
LIMIT %(limit)s;
"""

CATEGORIES = "SELECT DISTINCT category FROM products ORDER BY category;"

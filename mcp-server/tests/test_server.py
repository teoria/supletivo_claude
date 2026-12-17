import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import server


class QueryRulesTest(unittest.TestCase):
    def test_select_is_allowed(self):
        self.assertIsNone(server.check_query("select * from orders"))

    def test_with_select_is_allowed(self):
        self.assertIsNone(server.check_query("with o as (select 1) select * from o"))

    def test_writes_are_blocked(self):
        for sql in [
            "delete from orders",
            "drop table orders",
            "update orders set status = 'x'",
        ]:
            self.assertIsNotNone(server.check_query(sql), sql)

    def test_hidden_write_after_select_is_blocked(self):
        self.assertIsNotNone(server.check_query("select 1; drop table orders"))


class ToolsTest(unittest.TestCase):
    def test_list_tables(self):
        self.assertEqual(server.list_tables(), ["customers", "orders"])

    def test_describe_unknown_table(self):
        with self.assertRaises(ValueError):
            server.describe_table("payments")

    def test_revenue_query(self):
        result = server.run_query(
            "select sum(amount_cents) / 100.0 from orders where status = 'shipped'"
        )
        self.assertEqual(result["rows"][0][0], 609.9)


if __name__ == "__main__":
    unittest.main()

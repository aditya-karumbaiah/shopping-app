import unittest

from app import app


class CatalogApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_products_endpoint_returns_catalog(self):
        response = self.client.get("/api/products")

        self.assertEqual(response.status_code, 200)
        products = response.get_json()
        self.assertEqual(len(products), 6)
        self.assertTrue(all({"id", "name", "price", "image"} <= product.keys() for product in products))

    def test_health_endpoint_reports_ok(self):
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), {"status": "ok"})


if __name__ == "__main__":
    unittest.main()
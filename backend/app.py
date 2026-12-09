import json
from pathlib import Path

from flask import Flask, jsonify

app = Flask(__name__)
PRODUCTS_PATH = Path(__file__).with_name("products.json")


def load_products():
    with PRODUCTS_PATH.open(encoding="utf-8") as products_file:
        return json.load(products_file)


@app.get("/api/products")
def get_products():
    return jsonify(load_products())


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
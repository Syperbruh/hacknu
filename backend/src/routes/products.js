const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const productsPath = path.join(__dirname, "../../data/products.json");

function loadProducts() {
  try {
    if (!fs.existsSync(productsPath)) {
      console.warn("⚠️ products.json не найден:", productsPath);
      return [];
    }
    const data = fs.readFileSync(productsPath, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    console.error("Ошибка чтения products.json:", e);
    return [];
  }
}

router.get("/", (req, res) => {
  const products = loadProducts();
  res.json(products);
});

router.get("/search", (req, res) => {
  const { type, name } = req.query;
  let products = loadProducts();

  if (type) {
    const t = type.toLowerCase();
    products = products.filter((p) => (p.Type || "").toLowerCase().includes(t));
  }

  if (name) {
    const n = name.toLowerCase();
    products = products.filter((p) => (p.Name || "").toLowerCase().includes(n));
  }

  res.json(products);
});

router.get("/:id", (req, res) => {
  const products = loadProducts();
  const id = Number(req.params.id);
  const found = products.find((p) => p.id === id);

  if (!found) {
    return res.status(404).json({ error: "Продукт не найден" });
  }

  res.json(found);
});

module.exports = router;

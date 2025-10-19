import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/ProductsPage.css";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    } catch (error) {
      console.error("Ошибка загрузки продуктов:", error);
    }
  }

  async function searchProducts() {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/products/search?name=${search}`
      );
      setProducts(res.data);
    } catch (error) {
      console.error("Ошибка поиска продуктов:", error);
    }
  }

  return (
    <div className="products-container p-6 bg-gray-50 min-h-screen">
      <div className="page-header mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="page-title text-2xl font-semibold text-emerald-700">
          🏦 Банковские продукты
        </h2>

        <div className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию..."
            className="border p-2 rounded flex-1 md:w-64 focus:ring-2 focus:ring-emerald-300 outline-none"
          />
          <button
            onClick={searchProducts}
            className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 transition-colors"
          >
            Найти
          </button>
        </div>
      </div>

      <div className="products-grid grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.length === 0 && (
          <p className="text-gray-500">Нет данных о продуктах</p>
        )}

        {products.map((p, i) => (
          <div
            key={i}
            className="product-card bg-white p-4 rounded-xl shadow hover:shadow-md transition-shadow border border-gray-100"
          >
            <div className="product-info mb-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-1">
                {p.Name || p.name || "Без названия"}
              </h3>
              {p.price && (
                <p className="text-emerald-700 font-medium mb-2">
                  {p.price.toLocaleString("ru-RU")} ₸
                </p>
              )}
              {p.description && (
                <p className="text-gray-600 text-sm mb-3">{p.description}</p>
              )}
            </div>

            <div className="product-details space-y-1 border-t pt-2">
              {Object.entries(p).map(([key, value]) => {
                if (
                  !value ||
                  key === "id" ||
                  /image|name|price|description|type/i.test(key)
                )
                  return null;

                return (
                  <div
                    key={key}
                    className="text-sm text-gray-700 flex justify-between"
                  >
                    <span className="capitalize text-gray-500">
                      {key.replace(/_/g, " ")}:
                    </span>
                    <span className="font-medium text-emerald-700 text-right">
                      {String(value)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

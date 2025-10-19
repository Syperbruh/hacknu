import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();

  const menu = [
    { path: "/", label: "💬 Диалог" },
    { path: "/products", label: "🏦 Продукты" },
    { path: "/goals", label: "🎯 Мои цели" },
    { path: "/accounts", label: "💰 Счёта" },
  ];

  return (
    <header className="bg-white/80 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
        {/* Логотип */}
        <h1 className="text-2xl font-bold text-emerald-700">
          Zaman AI Assistant
        </h1>

        {/* Навигация */}
        <nav className="flex gap-3 md:gap-5">
          {menu.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3 py-2 rounded-md font-medium transition-colors ${
                pathname === item.path
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

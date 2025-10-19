import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Layout from "./Layout";
import ChatPage from "./pages/ChatPage";
import ProductsPage from "./pages/ProductsPage";
import GoalsPage from "./pages/GoalsPage";
import AccountsPage from "./pages/AccountsPage";

import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <div
        style={{
          padding: 8,
          borderBottom: "1px solid #eee",
          display: "flex",
          gap: 8,
        }}
      >
      </div>
      <Layout>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);

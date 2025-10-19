import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './styles/global.css';

export default function Layout({ children }) {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active-nav-link' : '';
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <h1 className="logo">Zaman AI Assistant</h1>
          <nav className="nav-menu">
            <Link to="/" className={`nav-link ${isActive('/')}`}>Чат</Link>
            <Link to="/products" className={`nav-link ${isActive('/products')}`}>Продукты</Link>
            <Link to="/goals" className={`nav-link ${isActive('/goals')}`}>Цели</Link>
            <Link to="/accounts" className={`nav-link ${isActive('/accounts')}`}>Счёта</Link>
          </nav>
        </div>
      </header>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
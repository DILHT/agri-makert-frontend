import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo">
          <span style={{ fontSize: '1.5em' }}>🌱</span>
          <h1>AgriMarket</h1>
        </Link>
        
        <nav className="nav">
          <Link to="/products">🛍️ Products</Link>
          
          {user ? (
            <>
              {user.role === 'farmer' ? (
                <>
                  <Link to="/farmer/dashboard">📊 Dashboard</Link>
                  <Link to="/farmer/add-product">➕ Add Product</Link>
                </>
              ) : (
                <Link to="/cart" className="cart-link">
                  🛒 Cart 
                  {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                </Link>
              )}
              
              <span style={{ 
                background: 'rgba(255,255,255,0.1)', 
                padding: '0.5rem 1rem', 
                borderRadius: '20px',
                fontSize: '0.9rem'
              }}>
                👋 {user.username}
              </span>
              
              <button onClick={handleLogout} className="logout-btn">
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">🔑 Login</Link>
              <Link to="/register">✨ Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="hero">
        <h1>Fresh From Farm to Table</h1>
        <p>Discover the finest farm-fresh produce directly from local farmers. Quality you can taste, service you can trust.</p>
        
        {!user ? (
          <div className="hero-buttons">
            <Link to="/register" className="btn-primary">
              🚀 Get Started
            </Link>
            <Link to="/products" className="btn-secondary">
              🛍️ Shop Now
            </Link>
          </div>
        ) : (
          <div className="hero-buttons">
            <Link to="/products" className="btn-primary">
              🛍️ Browse Products
            </Link>
            {user.role === 'farmer' ? (
              <Link to="/farmer/dashboard" className="btn-secondary">
                👨‍🌾 Farmer Dashboard
              </Link>
            ) : (
              <Link to="/cart" className="btn-secondary">
                🛒 View Cart
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="feature-card">
          <span className="feature-icon">🌱</span>
          <h3>Fresh & Organic</h3>
          <p>Get the freshest organic produce directly from local farms. No middlemen, just pure quality.</p>
        </div>
        
        <div className="feature-card">
          <span className="feature-icon">🚚</span>
          <h3>Fast Delivery</h3>
          <p>Quick and reliable delivery straight to your doorstep. Freshness guaranteed.</p>
        </div>
        
        <div className="feature-card">
          <span className="feature-icon">💚</span>
          <h3>Support Local</h3>
          <p>Help local farmers grow their business while enjoying the best quality products.</p>
        </div>
        
        <div className="feature-card">
          <span className="feature-icon">🔒</span>
          <h3>Secure Payments</h3>
          <p>Safe and secure payment processing with multiple options for your convenience.</p>
        </div>
      </section>

      {/* Stats Section */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">500+</div>
          <div className="stat-label">Happy Farmers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">10,000+</div>
          <div className="stat-label">Products Available</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">50,000+</div>
          <div className="stat-label">Satisfied Customers</div>
        </div>
      
      </div>
    </div>
  );
};

export default Home;
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [selectedCategory, searchTerm]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (searchTerm) params.append('search', searchTerm);
      if (user?.role === 'farmer') params.append('farmerId', user.id);

      const response = await fetch(`${process.env.REACT_APP_API_URL}/products?${params}`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    const response = await fetch(`${process.env.REACT_APP_API_URL}/categories`);
    const data = await response.json();
    setCategories(data);
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      alert('Please login to add items to cart');
      return;
    }

    const result = await addToCart(productId, 1);
    if (result.success) {
      alert('Product added to cart!');
    } else {
      alert(result.error);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      alert('Product deleted successfully!');
      fetchProducts(); // Refresh the list
    } catch (err) {
      alert(err.message);
    }
  };

  const updateProductStatus = async (productId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_URL}/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus
        })
      });

      if (response.ok) {
        alert(`Product ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`);
        fetchProducts(); // Refresh the list
      } else {
        const data = await response.json();
        throw new Error(data.error);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        Loading fresh products...
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="products-header">
        <h2>
          {user?.role === 'farmer' ? 'My Products' : 'Farm Products'}
          {user?.role === 'farmer' && (
            <Link to="/farmer/add-product" className="add-product-btn">
              + Add New Product
            </Link>
          )}
        </h2>
      </div>
      
      <div className="filters">
        <input
          type="text"
          placeholder="🔍 Search for fresh produce..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-select"
        >
          <option value="">All Categories</option>
          {categories.map(category => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="error-message">{error}</div>}

      {products.length === 0 ? (
        <div className="empty-state">
          <h3>No products found</h3>
          <p>Try adjusting your search or browse different categories</p>
          {user?.role === 'farmer' && (
            <Link to="/farmer/add-product" className="btn-primary">
              Add Your First Product
            </Link>
          )}
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '1rem', color: 'var(--text-light)' }}>
            Found {products.length} product{products.length !== 1 ? 's' : ''}
          </div>
          <div className="products-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  <img 
                    src={product.image_url } 
                    alt={product.name || 'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80'}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="product-badges">
                    {product.is_organic && <span className="organic-badge">🌱 Organic</span>}
                    {product.quantity === 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                    {product.status !== 'active' && <span className="inactive-badge">Inactive</span>}
                  </div>

                  {/* Farmer Actions */}
                  {user?.role === 'farmer' && (
                    <div className="product-actions">
                      <Link 
                        to={`/farmer/edit-product/${product.id}`}
                        className="edit-btn"
                        title="Edit Product"
                      >
                        ✏️
                      </Link>
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        className="delete-btn"
                        title="Delete Product"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="farmer-name">By : {product.farmer_username}</p>
                  <p className="product-description">{product.description}</p>
                  <div className="product-price">${product.price} each</div>
                  <p className="product-quantity">
                    {product.quantity > 0 
                      ? `${product.quantity}  available`
                      : 'Out of stock'
                    }
                  </p>

                  {/* Farmer Status Controls */}
                  {user?.role === 'farmer' && (
                    <div className="status-controls">
                      <select 
                        value={product.status} 
                        onChange={(e) => updateProductStatus(product.id, e.target.value)}
                        className="status-select"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  )}

                  {/* Customer Add to Cart */}

                {user?.role !== 'farmer' && (
                  <button 
                    onClick={() => handleAddToCart(product.id)}
                    disabled={product.quantity === 0 || product.status !== 'active'}
                    className="add-to-cart-btn"
                  >
                    {!user ? '🔐 Login to Purchase' :  // Now this works!
                    product.quantity === 0 ? 'Out of Stock' : 
                    product.status !== 'active' ? 'Not Available' :
                    '🛒 Add to Cart'}
                  </button>
                )}

                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ProductList;
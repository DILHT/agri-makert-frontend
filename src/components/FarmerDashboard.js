import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FarmerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchFarmerProducts();
  }, []);

  const fetchFarmerProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_URL}/farmers/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading your products...</div>;
  }

  return (
    <div className="farmer-dashboard">
      <div className="dashboard-header">
        <h2>Farmer Dashboard</h2>
        <p>Welcome back, {user?.username}! Manage your farm products here.</p>
        <Link to="/farmer/add-product" className="btn-primary">
          + Add New Product
        </Link>
      </div>

      <div className="products-section">
        <h3>Your Products ({products.length})</h3>
        
        {products.length === 0 ? (
          <div className="no-products">
            <p>You haven't added any products yet.</p>
            <Link to="/farmer/add-product" className="btn-secondary">
              Add Your First Product
            </Link>
          </div>
        ) : (
          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name-cell">
                        {product.image_url && (
                          <img 
                            src={product.image_url} 
                            alt={product.name}
                            className="product-thumbnail"
                          />
                        )}
                        {product.name}
                      </div>
                    </td>
                    <td>${product.price} / {product.unit}</td>
                    <td>{product.quantity_available}</td>
                    <td>
                      <span className={`status ${product.status}`}>
                        {product.status}
                      </span>
                    </td>
                    <td>{product.category_name}</td>
                    <td>
                      <div className="table-actions">
                        <Link 
                          to={`/farmer/edit-product/${product.id}`}
                          className="edit-link"
                        >
                          Edit
                        </Link>
                        <Link 
                          to={`/products`}
                          className="view-link"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerDashboard;
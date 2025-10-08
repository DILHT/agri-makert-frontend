import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';

const EditProductForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantityAvailable: '',
    unit: 'kg',
    categoryId: '',
    isOrganic: false,
    status: 'active'
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [currentImage, setCurrentImage] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const { productId } = useParams();

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/products?farmerId=${user?.id}`);
      const products = await response.json();
      const product = products.find(p => p.id === parseInt(productId));
      
      if (product) {
        setFormData({
          name: product.name,
          description: product.description,
          price: product.price.toString(),
          quantityAvailable: product.quantity_available.toString(),
          unit: product.unit,
          categoryId: product.category_id.toString(),
          isOrganic: product.is_organic,
          status: product.status
        });
        setCurrentImage(product.image_url);
      } else {
        setError('Product not found');
      }
    } catch (err) {
      setError('Failed to fetch product details');
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchCategories = async () => {
    const response = await fetch(`${process.env.REACT_APP_API_URL}/categories`);
    const data = await response.json();
    setCategories(data);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }

      setImage(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!user || user.userType !== 'farmer') {
      setError('Only farmers can edit products');
      setLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('quantityAvailable', formData.quantityAvailable);
      formDataToSend.append('unit', formData.unit);
      formDataToSend.append('categoryId', formData.categoryId);
      formDataToSend.append('isOrganic', formData.isOrganic.toString());
      formDataToSend.append('status', formData.status);
      
      if (image) {
        formDataToSend.append('image', image);
      }

      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_URL}/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      alert('Product updated successfully!');
      navigate('/farmer/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <div className="loading">Loading product details...</div>;
  }

  return (
    <div className="product-form-container">
      <div className="product-form">
        <h2>Edit Product</h2>
        
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Image Upload Section */}
          <div className="form-group">
            <label>Product Image</label>
            <div className="image-upload-section">
              <div className="image-preview">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="preview-image" />
                ) : currentImage ? (
                  <img src={currentImage} alt="Current" className="preview-image" />
                ) : (
                  <div className="image-placeholder">
                    <span>📷</span>
                    <p>No image selected</p>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="image-input"
                id="product-image"
              />
              <label htmlFor="product-image" className="image-upload-btn">
                📸 Change Image
              </label>
              <p className="image-help">Leave empty to keep current image</p>
            </div>
          </div>

          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Organic Tomatoes"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              placeholder="Describe your product in detail..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price ($)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                placeholder="0.00"
              />
            </div>

            <div className="form-group">
              <label>Quantity Available</label>
              <input
                type="number"
                name="quantityAvailable"
                value={formData.quantityAvailable}
                onChange={handleChange}
                required
                min="0"
                placeholder="100"
              />
            </div>

            <div className="form-group">
              <label>Unit</label>
              <select name="unit" value={formData.unit} onChange={handleChange}>
                <option value="kg">kg</option>
                <option value="lb">lb</option>
                <option value="piece">piece</option>
                <option value="bunch">bunch</option>
                <option value="dozen">dozen</option>
                <option value="bag">bag</option>
                <option value="box">box</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select 
              name="categoryId" 
              value={formData.categoryId} 
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isOrganic"
                  checked={formData.isOrganic}
                  onChange={handleChange}
                />
                🌱 Certified Organic Product
              </label>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => navigate('/farmer/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Updating Product...
                </>
              ) : (
                '💾 Update Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProductForm;
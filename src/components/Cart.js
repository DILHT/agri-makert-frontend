import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Cart = () => {
  const { cartItems, updateCartItem, removeFromCart, getCartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    const result = await updateCartItem(productId, newQuantity);
    if (!result.success) {
      alert(result.error);
    }
  };

  const handleRemoveItem = async (productId) => {
    const result = await removeFromCart(productId);
    if (!result.success) {
      alert(result.error);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  if (!user) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Please login to view your cart</h2>
          <Link to="/login" className="btn-primary">Login</Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Your cart is empty</h2>
          <p>Add some fresh farm products to get started!</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h2>Shopping Cart ({cartItems.length} items)</h2>
        <Link to="/products" className="continue-shopping"> ← Continue Shopping</Link>
      </div>

      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.product_id} className="cart-item">
              <div className="item-image">
                <img 
                  src={item.image_url || 'https://via.placeholder.com/100x100/4CAF50/white?text=Product'} 
                  alt={item.name}
                />
              </div>
              
              <div className="item-details">
                <h3>{item.name}</h3>
                <p className="farmer">Farmer: {item.farmer_username}</p>
                <p className="price">${item.price} / unit</p>
              </div>

              <div className="quantity-controls">
                <button  className='remove-btn-quantity'
                  onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button  className='add-btn-quantity'
                  onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                  disabled={item.quantity >= item.quantity_available}
                >
                  +
                </button>
              </div>

              <div className="item-total">
                ${(item.price * item.quantity).toFixed(2)}
              </div>

              <button 
                className="remove-item-btn"
                onClick={() => handleRemoveItem(item.product_id)}
                title="Remove item"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>${getCartTotal().toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping:</span>
            <span>$0.00</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>${getCartTotal().toFixed(2)}</span>
          </div>
          
          <button 
            className="checkout-btn"
            onClick={handleCheckout}
          >
            Proceed to Checkout 
          </button>

          {/* <p className="security-note">🔒 Secure checkout with Stripe</p> */}
        </div>
      </div>
    </div>
  );
};

export default Cart;
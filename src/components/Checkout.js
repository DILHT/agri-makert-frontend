import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import StripeCheckout from './StripeCheckout';

// Initialize Stripe
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    shippingAddress: '',
    city: '',
    state: '',
    zipCode: '',
    phone: ''
  });
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderCreated, setOrderCreated] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  useEffect(() => {
    if (cartItems.length > 0 && !orderCreated) {
      createOrder();
    }
  }, [cartItems, orderCreated]);

  const createOrder = async () => {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cartItems.map(item => ({
            productId: item.product_id,
            quantity: item.quantity,
            unitPrice: item.price,
            totalPrice: item.price * item.quantity
          })),
          shippingAddress: `${formData.shippingAddress}, ${formData.city}, ${formData.state} ${formData.zipCode}`,
          totalAmount: getCartTotal()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      setClientSecret(data.clientSecret);
      setOrderCreated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    alert('Payment successful! Your order has been placed.');
    clearCart();
    navigate('/');
  };

  const handlePaymentError = (errorMessage) => {
    setError(errorMessage);
  };

  if (!user) {
    return (
      <div className="checkout-container">
        <div className="checkout-empty">
          <h2>Please login to checkout</h2>
          <button onClick={() => navigate('/login')} className="btn-primary">
            Login
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-container">
        <div className="checkout-empty">
          <h2>Your cart is empty</h2>
          <button onClick={() => navigate('/products')} className="btn-primary">
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h2>Checkout</h2>
        <button onClick={() => navigate('/cart')} className="back-to-cart">
          ← Back to Cart
        </button>
      </div>

      <div className="checkout-content">
        <div className="checkout-form-section">
          <form>
            <h3>Shipping Information</h3>
            
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label>Full Address</label>
              <input
                type="text"
                name="shippingAddress"
                value={formData.shippingAddress}
                onChange={handleInputChange}
                required
                placeholder="123 Main St"
                disabled={orderCreated}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                                value={formData.city}
                onChange={handleInputChange}
                required
                placeholder="City"
                disabled={orderCreated}
              />
            </div>

            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                required
                placeholder="State"
                disabled={orderCreated}
              />
            </div>

            <div className="form-group">
              <label>ZIP Code</label>
              <input
                type="text"
                name="zipCode"
                value={formData.zipCode}
                onChange={handleInputChange}
                required
                placeholder="12345"
                disabled={orderCreated}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              required
              placeholder="+1 (555) 123-4567"
              disabled={orderCreated}
            />
          </div>

          {!orderCreated && (
            <button 
              type="button" 
              onClick={createOrder}
              disabled={loading || !formData.shippingAddress || !formData.city || !formData.state || !formData.zipCode}
              className="create-order-btn"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Creating Order...
                </>
              ) : (
                'Continue to Payment'
              )}
            </button>
          )}
        </form>

        {orderCreated && clientSecret && (
          <div className="payment-section">
            <h3>Payment Information</h3>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripeCheckout 
                clientSecret={clientSecret}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            </Elements>
          </div>
        )}
      </div>

      <div className="order-summary-section">
        <div className="order-summary">
          <h3>Order Summary</h3>
          
          <div className="order-items">
            {cartItems.map(item => (
              <div key={item.product_id} className="order-item">
                <div className="item-info">
                  <span className="item-name">{item.name}</span>
                  <span className="item-quantity">Qty: {item.quantity}</span>
                </div>
                <span className="item-price">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="order-totals">
            <div className="total-row">
              <span>Subtotal:</span>
              <span>${getCartTotal().toFixed(2)}</span>
            </div>
            <div className="total-row">
              <span>Shipping:</span>
              <span>$0.00</span>
            </div>
            <div className="total-row">
              <span>Tax:</span>
              <span>$0.00</span>
            </div>
            <div className="total-row grand-total">
              <span>Total:</span>
              <span>${getCartTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export default Checkout;
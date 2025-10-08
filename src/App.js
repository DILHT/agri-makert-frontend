import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import EditProductForm from './components/EditProductForm';
import FarmerDashboard from './components/FarmerDashboard';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import './App.css';

// Protected Route component
const ProtectedRoute = ({ children, farmerOnly = false }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="loading">Loading...</div>;

  if (!user) return <Navigate to="/login" />;

  if (farmerOnly && user.role !== 'farmer') {
    return <Navigate to="/" />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="App">
            <Header />
            <main>
              <Routes>
                <Route path="/products" element={<ProductList />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={<Home />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route 
                  path="/farmer/dashboard" 
                  element={
                    <ProtectedRoute farmerOnly>
                      <FarmerDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/farmer/add-product" 
                  element={
                    <ProtectedRoute farmerOnly>
                      <ProductForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/farmer/edit-product/:productId" 
                  element={
                    <ProtectedRoute farmerOnly>
                      <EditProductForm />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </main>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
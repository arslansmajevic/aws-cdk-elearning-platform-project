import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LoginFormData } from '../types';
import { login } from '../services/api'; 

// Icons
import plusIcon from '../assets/icons/plus.svg';
import minusIcon from '../assets/icons/minus.svg';
import derivativeIcon from '../assets/icons/derivative.svg';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    location.state?.message || null
  );

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) setError(null);
    if (successMessage) setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validate fields are not empty
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }
    
    if (!formData.password.trim()) {
      setError('Password is required');
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
      
    } catch (err: any) {
      console.error('Login error:', err);
      
      const errorMessage = err.message || '';
      
      if (errorMessage.includes('Incorrect username or password')) {
        setError('Incorrect email or password. Please try again.');
      } else if (errorMessage.includes('User does not exist')) {
        setError('No account found with this email address.');
      } else if (errorMessage.includes('NotAuthorizedException')) {
        setError('Incorrect email or password. Please try again.');
      } else if (errorMessage.includes('UserNotFoundException')) {
        setError('No account found with this email address.');
      } else if (errorMessage.includes('Network')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('Login failed. Please check your credentials and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-dark via-primary-purple to-primary-dark flex items-center justify-center p-4 relative overflow-hidden">

      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">

        {/* TOP-LEFT plus */}
        <img
          src={plusIcon}
          alt=""
          className="absolute w-60 animate-float z-20"
          style={{
            top: "17%",
            left: "27%",
            filter: "drop-shadow(0 0 35px rgba(132, 204, 22, 0.8))",
            transform: "rotate(18deg)",
          }}
        />

        {/* BOTTOM-LEFT minus */}
        <img
          src={minusIcon}
          alt=""
          className="absolute w-60 animate-float opacity-80"
          style={{
            bottom: "15%",
            left: "26%",
            animationDelay: "1s",
            filter: "drop-shadow(0 0 45px rgba(56, 189, 248, 0.9))",
            transform: "rotate(-18deg)",
          }}
        />

        {/* BOTTOM-RIGHT plus */}
        <img
          src={plusIcon}
          alt=""
          className="absolute w-53 animate-float z-20"
          style={{
            bottom: "11%",
            right: "24%",
            animationDelay: "1.5s",
            filter: "drop-shadow(0 0 35px rgba(132, 204, 22, 0.8))",
            transform: "rotate(12deg)",
          }}
        />

        {/* TOP-RIGHT derivative */}
        <img
          src={derivativeIcon}
          alt=""
          className="absolute w-50 animate-float opacity-90"
          style={{
            top: "7%",
            right: "17%",
            transform: "rotate(8deg)",
            animationDelay: "1.2s",
            filter: "drop-shadow(0 0 40px rgba(255, 180, 0, 0.9))",
          }}
        />
      </div>

      {/* ---- Login component ---- */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-10 w-full max-w-lg border border-white/20 shadow-2xl relative z-10">
        <h1 className="text-white text-5xl font-bold text-center mb-10">Login</h1>

        <form onSubmit={handleSubmit} className="space-y-6">

          {successMessage && (
            <div className="bg-green-500/20 border border-green-500 text-white px-4 py-3 rounded-xl">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-white px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="text-white text-base block mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="username@gmail.com"
              className="w-full px-5 py-3.5 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-white text-base block mb-2">Password</label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="w-full px-5 py-3.5 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                
                disabled={loading}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                disabled={loading}
              >
                {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" 
                    fill="none" viewBox="0 0 24 24" strokeWidth={1.5} 
                    stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                        d="M2.25 12s3.75-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
                    <path strokeLinecap="round" strokeLinejoin="round" 
                        d="M12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />
                </svg>
                ) : (
                <svg xmlns="http://www.w3.org/2000/svg" 
                    fill="none" viewBox="0 0 24 24" strokeWidth={1.5} 
                    stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                        d="M3 3l18 18M10.5 10.5A3.75 3.75 0 0113.5 13.5M6.52 6.52C4.09 8.1 2.25 12 2.25 12s3.75 7.5 9.75 7.5c2.07 0 3.9-.59 5.5-1.52M17.48 17.48C19.91 15.9 21.75 12 21.75 12s-3.75-7.5-9.75-7.5c-2.07 0-3.9.59-5.5 1.52" />
                </svg>
                )}
              </button>
            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-semibold py-4 rounded-xl hover:from-pink-600 hover:to-red-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Register */}
        <div className="text-center mt-8">
          <p className="text-white text-base">
            Don't have an account yet?{" "}
            <Link to="/register" className="font-semibold hover:underline">
              Register for free
            </Link>
          </p>
        </div>
      </div>

      {/* FOOTER */}
      <div className="absolute bottom-6 text-white/60 text-sm z-30">
        AIC Group 11, WS 25
      </div>

    </div>
  );
};

export default LoginPage;
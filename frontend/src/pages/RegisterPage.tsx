import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RegisterFormData } from '../types';
import { register } from '../services/api'; 

// Icons
import plusIcon from '../assets/icons/plus.svg';
import minusIcon from '../assets/icons/minus.svg';
import derivativeIcon from '../assets/icons/derivative.svg';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<RegisterFormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({
        ...formData,
        profilePicture: file,
      });
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validate all fields are filled
    if (!formData.firstName.trim()) {
      setError('First name is required');
      return;
    }
    
    if (!formData.lastName.trim()) {
      setError('Last name is required');
      return;
    }
    
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }
    
    if (!formData.password.trim()) {
      setError('Password is required');
      return;
    }
    
    if (!formData.confirmPassword.trim()) {
      setError('Please confirm your password');
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }
    
    // Validate password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, number, and special character (@$!%*?&)');
      return;
    }
    
    setLoading(true);
    
    try {
      await register({
        email: formData.email,
        password: formData.password,
        givenName: formData.firstName,
        familyName: formData.lastName,
      });
      
      navigate('/login', { 
        state: { 
          message: 'Registration successful! Please login with your credentials.' 
        } 
      });
      
    } catch (err: any) {
      console.error('Registration error:', err);
      
      // Handle specific error cases
      const errorMessage = err.message || '';
      
    if (errorMessage.toLowerCase().includes('exists') || 
        errorMessage.toLowerCase().includes('usernameexists') ||
        errorMessage.toLowerCase().includes('already registered')) {
          setError('This email is already registered. Please use a different email or login instead.');
        } else if (errorMessage.includes('InvalidPasswordException')) {
          setError('Password does not meet requirements. Please use a stronger password.');
        } else if (errorMessage.includes('InvalidParameterException')) {
          setError('Invalid email or password format. Please check your input.');
        } else if (errorMessage.includes('Network')) {
          setError('Network error. Please check your connection and try again.');
        } else {
          setError(errorMessage || 'Registration failed. Please try again.');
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
            top: "12%",
            left: "26%",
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
            bottom: "10%",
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
            bottom: "8%",
            right: "23%",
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
            top: "5%",
            right: "16%",
            transform: "rotate(8deg)",
            animationDelay: "1.2s",
            filter: "drop-shadow(0 0 40px rgba(255, 180, 0, 0.9))",
          }}
        />
      </div>

      {/* ---- REGISTER CARD ---- */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-10 w-full max-w-lg border border-white/20 shadow-2xl relative z-10">
        <h1 className="text-white text-5xl font-bold text-center mb-8">Register</h1>

        <form onSubmit={handleSubmit} className="space-y-5">

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-white px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Name fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white text-sm block mb-2">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="John"
                className="w-full px-4 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                
                disabled={loading}
              />
            </div>
            <div>
              <label className="text-white text-sm block mb-2">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Doe"
                className="w-full px-4 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                
                disabled={loading}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-white text-sm block mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="username@gmail.com"
              className="w-full px-5 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
              
              disabled={loading}
            />
          </div>

          {/* Password*/}
          <div>
            <label className="text-white text-sm block mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="w-full px-5 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                disabled={loading}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.5 10.5A3.75 3.75 0 0113.5 13.5M6.52 6.52C4.09 8.1 2.25 12 2.25 12s3.75 7.5 9.75 7.5c2.07 0 3.9-.59 5.5-1.52M17.48 17.48C19.91 15.9 21.75 12 21.75 12s-3.75-7.5-9.75-7.5c-2.07 0-3.9.59-5.5 1.52" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div>
            <label className="text-white text-sm block mb-2">Retype your password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Password"
                className="w-full px-5 py-3 rounded-xl bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                disabled={loading}
              >
                {showConfirmPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.5 10.5A3.75 3.75 0 0113.5 13.5M6.52 6.52C4.09 8.1 2.25 12 2.25 12s3.75 7.5 9.75 7.5c2.07 0 3.9-.59 5.5-1.52M17.48 17.48C19.91 15.9 21.75 12 21.75 12s-3.75-7.5-9.75-7.5c-2.07 0-3.9.59-5.5 1.52" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-semibold py-4 rounded-xl hover:from-pink-600 hover:to-red-600 transition-all shadow-lg mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing up...' : 'Sign up'}
          </button>
        </form>

        {/* Login redirect*/}
        <div className="text-center mt-6">
          <p className="text-white text-base">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold hover:underline">
              Sign in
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

export default RegisterPage;
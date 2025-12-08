import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RegisterFormData } from '../types';

// Icons
import plusIcon from '../assets/icons/plus.svg';
import minusIcon from '../assets/icons/minus.svg';
import derivativeIcon from '../assets/icons/derivative.svg';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    
    // TODO: Connect to backend registration
    console.log('Registration attempt:', formData);
    // For now, just navigate to login
    navigate('/login');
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

          {/* Profile picture upload */}
          <div className="flex flex-col items-center mb-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center overflow-hidden">
                {profilePreview ? (
                  <img src={profilePreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-white/60">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-pink-500 rounded-full p-2 cursor-pointer hover:bg-pink-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-white">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-white/60 text-xs mt-2">Profile Picture (Optional)</p>
          </div>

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
                required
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
                required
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
              required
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
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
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
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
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
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-semibold py-4 rounded-xl hover:from-pink-600 hover:to-red-600 transition-all shadow-lg mt-6"
          >
            Sign up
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
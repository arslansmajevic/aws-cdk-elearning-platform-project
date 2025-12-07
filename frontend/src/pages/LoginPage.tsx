import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LoginFormData } from '../types';

// Icons
import plusIcon from '../assets/icons/plus.svg';
import minusIcon from '../assets/icons/minus.svg';
import derivativeIcon from '../assets/icons/derivative.svg';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login attempt:', formData);
    navigate('/dashboard');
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
              required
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
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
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

            <div className="text-right mt-2">
              <a href="#" className="text-white text-sm hover:underline">
                Forgot Password?
              </a>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-semibold py-4 rounded-xl hover:from-pink-600 hover:to-red-600 transition-all shadow-lg"
          >
            Sign in
          </button>
        </form>

        {/* Register */}
        <div className="text-center mt-8">
          <p className="text-white text-base">
            Don’t have an account yet?{" "}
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

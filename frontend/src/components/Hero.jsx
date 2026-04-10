import React from "react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <div className="relative w-full h-[60vh] sm:h-[70vh] rounded-2xl overflow-hidden shadow-2xl mb-12 flex items-center justify-center bg-gray-900 group">
      {/* Background Image */}
      <img 
        className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-opacity duration-700" 
        src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1600" 
        alt="Fresh Groceries" 
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-4 flex flex-col items-center">
        <div className="mb-4 inline-block px-5 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-emerald-300 text-sm font-semibold tracking-wider animate-fade-in-down">
          100% ORGANIC & FRESH
        </div>
        
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white mb-6 drop-shadow-lg tracking-tight">
          Your Daily <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Fresh</span> Groceries
        </h1>
        
        <p className="text-gray-300 text-lg sm:text-xl max-w-2xl mx-auto mb-8 drop-shadow-md">
          Farm-fresh produce, daily essentials, and healthy choices delivered right to your doorstep.
        </p>
        
        <Link to="/collection" className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-300 bg-emerald-600 rounded-full hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] transform hover:-translate-y-1">
          Shop Now
          <svg className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
        </Link>
      </div>
    </div>
  );
};

export default Hero;

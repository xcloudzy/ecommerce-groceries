import React, { useContext, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'

// Deterministic fake popularity from product name (consistent per product)
const getPopularity = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  const abs = Math.abs(hash);
  const rating = (4.0 + (abs % 10) * 0.09).toFixed(1);
  const reviews = 80 + (abs % 420);
  const likes = 120 + (abs % 880);
  return { rating: parseFloat(rating), reviews, likes };
};

const StarRating = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} className={`w-3 h-3 ${s <= full ? 'text-amber-400' : s === full + 1 && half ? 'text-amber-300' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
};

const ProductItem = ({ id, image, name, price, bestseller }) => {
  const { currency, addToCart, navigate, products } = useContext(ShopContext);
  const [liked, setLiked] = useState(false);
  const { rating, reviews, likes } = getPopularity(name);

  // Get actual price from cheapest active variant
  // stock null/undefined = legacy product = treat as in-stock
  const product = products.find(p => p._id === id);
  const allVariants = product?.variants || [];
  const activeVariants = allVariants.filter(v => v.isActive !== false && (v.stock == null || v.stock > 0));
  const isCompletelyOutOfStock = allVariants.length > 0 && activeVariants.length === 0;
  const displayPrice = activeVariants.length > 0
    ? Math.min(...activeVariants.map(v => v.price))
    : (allVariants[0]?.price ?? price);
  const hasMultiplePrices = activeVariants.length > 1 && new Set(activeVariants.map(v => v.price)).size > 1;

  const handleAddToCart = (e) => {
    e.preventDefault();
    const product = products.find(p => p._id === id);
    // Use first active variant's ID (null stock = legacy = in-stock)
    const defaultVariant = product?.variants?.find(v => v.isActive !== false && (v.stock == null || v.stock > 0)) || product?.variants?.[0];
    if (!defaultVariant) { toast.error('No variants available'); return; }
    addToCart(id, defaultVariant._id.toString());
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    handleAddToCart(e);
    navigate('/place-order');
  };

  const displayImage = Array.isArray(image) && image.length > 0 && image[0]
    ? image[0]
    : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400';

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden group">

      {/* Image */}
      <Link to={`/product/${id}`} className="block relative">
        <div className="overflow-hidden bg-gray-50 h-44 sm:h-52 flex items-center justify-center relative">
          <img
            className="w-full h-full object-cover group-hover:scale-105 transition-transform ease-in-out duration-500"
            src={displayImage}
            alt={name}
          />

          {/* Out of stock overlay */}
          {isCompletelyOutOfStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-white/90 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-full shadow">Out of Stock</span>
            </div>
          )}

          {/* Bestseller badge */}
          {bestseller && !isCompletelyOutOfStock && (
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-gradient-to-r from-orange-500 to-amber-400 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-md">
              🔥 Popular
            </div>
          )}

          {/* Wishlist heart */}
          <button
            onClick={(e) => { e.preventDefault(); setLiked(l => !l); }}
            className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${liked ? 'bg-red-500 text-white scale-110' : 'bg-white/80 text-gray-400 hover:text-red-400 hover:bg-white'}`}
          >
            <svg className="w-3.5 h-3.5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </Link>

      {/* Info */}
      <Link to={`/product/${id}`} className="px-3 pt-3 pb-1 block">
        <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{name}</p>

        {/* Rating row */}
        <div className="flex items-center gap-1.5 mt-1.5">
          <StarRating rating={rating} />
          <span className="text-xs font-bold text-amber-500">{rating}</span>
          <span className="text-[10px] text-gray-400">({reviews})</span>
        </div>

        {/* Likes */}
        <div className="flex items-center gap-1 mt-1">
          <svg className="w-3 h-3 text-red-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-[10px] text-gray-500 font-medium">{likes.toLocaleString()} people liked this</span>
        </div>

        {/* Price */}
        <p className="text-base font-bold text-emerald-600 mt-2">
          {hasMultiplePrices ? `From ${currency}${displayPrice}` : `${currency}${displayPrice}`}
        </p>
      </Link>

      {/* Buttons */}
      <div className="px-3 pb-3 mt-auto flex flex-col gap-1.5">
        <button
          onClick={handleAddToCart}
          disabled={isCompletelyOutOfStock}
          className="w-full bg-emerald-50 text-emerald-700 font-bold py-2 rounded-xl hover:bg-emerald-100 transition-colors text-xs border border-emerald-200 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {isCompletelyOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
        <button
          onClick={handleBuyNow}
          disabled={isCompletelyOutOfStock}
          className="w-full bg-emerald-600 text-white font-bold py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm text-xs disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};

export default ProductItem;
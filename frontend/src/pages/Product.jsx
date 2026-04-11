import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import RelatedProduct from "../components/RelatedProduct";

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
        <svg key={s} className={`w-4 h-4 ${s <= full ? 'text-amber-400' : s === full + 1 && half ? 'text-amber-300' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
};

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart, navigate } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [activeTab, setActiveTab] = useState("description"); // description or reviews

  const fetchProductData = async () => {
    products.forEach((item) => {
      if (item._id === productId) {
        setProductData(item);
        setImage(item.image[0]);
        setSize(item.sizes && item.sizes.length > 0 ? item.sizes[0] : '1 Unit');
      }
    });
  };

  useEffect(() => {
    fetchProductData();
  }, [productId, products]);

  if (!productData) {
    return (
      <div className="min-h-[80vh] flex justify-center items-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const { rating, reviews, likes } = getPopularity(productData.name);
  const imagesToDisplay = productData.image && productData.image.length > 0
    ? productData.image
    : ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'];

  return (
    <div className="border-t-2 pt-8 pb-20 transition-opacity ease-in duration-500 opacity-100 max-w-6xl mx-auto">
      
      {/* ── Product Data ────────────────────────────────────── */}
      <div className="flex gap-8 sm:gap-12 flex-col sm:flex-row bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 mb-12">
        
        {/* Product Image Gallery */}
        <div className="flex-1 flex flex-col-reverse gap-4 sm:flex-row">
          <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-auto justify-start sm:w-[20%] w-full gap-3 scroll-smooth scrollbar-thin">
            {imagesToDisplay.map((item, index) => (
              <img
                onClick={() => setImage(item)}
                src={item}
                key={index}
                className={`w-[22%] sm:w-full flex-shrink-0 cursor-pointer object-cover aspect-square rounded-xl transition-all duration-300 border-2 ${image === item ? 'border-emerald-500 shadow-md ring-2 ring-emerald-100' : 'border-gray-100 hover:border-emerald-300 opacity-70 hover:opacity-100'}`}
                alt={`${productData.name} thumbnail ${index + 1}`}
              />
            ))}
          </div>

          <div className="w-full sm:w-[80%] rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 relative group aspect-square">
            <img 
              src={image || imagesToDisplay[0]} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              alt={productData.name} 
            />
            {productData.bestseller && (
              <span className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                🔥 Bestseller
              </span>
            )}
          </div>
        </div>
        
        {/* Product Info */}
        <div className="flex-1 flex flex-col pt-2">
          
          <h1 className="font-bold text-3xl text-gray-800 leading-tight">{productData.name}</h1>
          
          <div className="flex items-center gap-3 mt-3">
            <StarRating rating={rating} />
            <span className="text-sm font-bold text-amber-500">{rating}</span>
            <span className="text-xs text-gray-500 underline cursor-pointer hover:text-emerald-600 transition-colors">({reviews} reviews)</span>
          </div>

          {/* Quick Stats / Badges */}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-emerald-100 flex items-center gap-1">
              ⚡ 10 Min Delivery
            </span>
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-blue-100 flex items-center gap-1">
              🥬 100% Fresh
            </span>
            {productData.stock !== undefined && (
              productData.stock === 0
                ? <span className="bg-red-50 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-md border border-red-100">❌ Out of Stock</span>
                : productData.stock <= (productData.lowStockThreshold || 10)
                ? <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-amber-100">⚠️ Only {productData.stock} left</span>
                : <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-emerald-100">✅ In Stock</span>
            )}
          </div>
          
          <p className="mt-6 text-4xl font-extrabold text-gray-900 tracking-tight">
            <span className="text-2xl text-emerald-600 mr-1">{currency}</span>
            {productData.price}
          </p>
          <p className="text-sm text-gray-400 mt-1 uppercase tracking-wide font-medium">Inclusive of all taxes</p>

          <p className="mt-5 text-gray-600 text-base leading-relaxed line-clamp-3">
            {productData.description}
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <p className="font-semibold text-gray-800">Select Quantity / Weight</p>
            <div className="flex flex-wrap gap-3">
              {productData.sizes.map((item, index) => (
                <button
                  onClick={() => setSize(item)}
                  key={index}
                  className={`border-2 py-2 px-5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    item === size 
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm" 
                      : "border-gray-200 text-gray-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <button 
              onClick={() => addToCart(productData._id, size)}
              disabled={productData.stock === 0}
              className="flex-1 bg-white border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:shadow-md font-bold text-sm px-8 py-4 transition-all rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {productData.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button 
              onClick={() => { addToCart(productData._id, size); navigate('/place-order'); }}
              disabled={productData.stock === 0}
              className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg font-bold text-sm px-8 py-4 transition-all rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              Buy Now
            </button>
          </div>

          {/* Social Proof */}
          <div className="mt-8 bg-gray-50 border border-gray-100 rounded-xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
              <span className="w-8 h-8 rounded-full bg-red-100 text-red-500 flex items-center justify-center">❤️</span>
              <p><span className="font-bold text-gray-800">{likes.toLocaleString()}</span> people liked this</p>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center">🛡️</span>
              <p>Easy return & exchange policy within 7 days</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs (Description & Reviews) ───────────────────── */}
      <div className="mb-12">
        <div className="flex border-b border-gray-200 gap-8">
          <button 
            onClick={() => setActiveTab("description")} 
            className={`pb-4 text-base font-bold transition-colors relative ${activeTab === 'description' ? 'text-emerald-600' : 'text-gray-500 hover:text-gray-800'}`}
          >
            Description
            {activeTab === 'description' && (
              <span className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 rounded-t-lg"></span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab("reviews")} 
            className={`pb-4 text-base font-bold transition-colors relative ${activeTab === 'reviews' ? 'text-emerald-600' : 'text-gray-500 hover:text-gray-800'}`}
          >
            Reviews ({reviews})
            {activeTab === 'reviews' && (
              <span className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 rounded-t-lg"></span>
            )}
          </button>
        </div>
        
        <div className="pt-6">
          {activeTab === "description" ? (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-gray-600 leading-relaxed space-y-4">
              <p>{productData.description}</p>
              <p>
                All our products are sourced directly from trusted local farmers and suppliers, ensuring maximum freshness and nutritional value. Each item is rigorously quality-checked before packaging, delivering only the best to your doorstep.
              </p>
              <p>
                We follow strict cold-chain standards to maintain product freshness during delivery. Best consumed within the recommended shelf life printed on the packaging. Store in a cool, dry place or refrigerate as directed.
              </p>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-gray-600">
               <div className="flex flex-col gap-6">
                  {/* Mock reviews */}
                  <div className="border-b border-gray-100 pb-4">
                     <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-gray-800">Rahul M.</span>
                        <StarRating rating={5.0} />
                     </div>
                     <p className="text-sm">Absolutely fresh and great quality! Delivered within 10 minutes just as promised. Highly recommend ordering groceries from here.</p>
                  </div>
                  <div className="border-b border-gray-100 pb-4">
                     <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-gray-800">Priya S.</span>
                        <StarRating rating={4.0} />
                     </div>
                     <p className="text-sm">Good quality produce, packaging was intact. Will definitely buy again. A slight delay in delivery but product was excellent.</p>
                  </div>
                  <div>
                     <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-gray-800">Amit K.</span>
                        <StarRating rating={4.5} />
                     </div>
                     <p className="text-sm">Value for money! The discounts are good and the freshness is comparable to a local mandi. App interface is very beautiful.</p>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Related Products ───────────────────────────────── */}
      <RelatedProduct category={productData.category} subCategory={productData.subCategory}/>

    </div>
  );
};

export default Product;

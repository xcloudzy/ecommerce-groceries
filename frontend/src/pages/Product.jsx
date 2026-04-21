import React, { useContext, useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import RelatedProduct from "../components/RelatedProduct";
import { toast } from "react-toastify";
import axios from "axios";

// ─── Helpers ──────────────────────────────────────────────────
const getPopularity = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) { hash = ((hash << 5) - hash) + name.charCodeAt(i); hash |= 0; }
  const abs = Math.abs(hash);
  return { rating: parseFloat((4.0 + (abs % 10) * 0.09).toFixed(1)), reviews: 80 + (abs % 420), likes: 120 + (abs % 880) };
};

// availableStock = stockQuantity - reservedStock (null = legacy = treat as in-stock)
const getAvailableStock = (variant) => {
  if (!variant) return 0;
  const stock = variant.stock ?? variant.stockQuantity;
  if (stock == null) return 999; // legacy product — treat as in-stock
  const reserved = variant.reservedStock ?? 0;
  return Math.max(0, stock - reserved);
};

const getStockState = (variant) => {
  const available = getAvailableStock(variant);
  const threshold = variant?.lowStockThreshold ?? 10;
  if (!variant || variant.isActive === false) return 'unavailable';
  if (available <= 0) return 'out_of_stock';
  if (available <= threshold) return 'low_stock';
  return 'in_stock';
};

// Pick best default variant: first in-stock active → first active → first
const pickDefaultVariant = (variants = []) => {
  if (!variants.length) return null;
  return (
    variants.find(v => v.isActive !== false && getAvailableStock(v) > 0) ||
    variants.find(v => v.isActive !== false) ||
    variants[0]
  );
};

// ─── Sub-components ───────────────────────────────────────────
const StarRating = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(s => (
        <svg key={s} className={`w-4 h-4 ${s<=full?'text-amber-400':s===full+1&&half?'text-amber-300':'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </span>
  );
};

const StockBadge = ({ stockState, available }) => {
  if (stockState === 'out_of_stock' || stockState === 'unavailable') {
    return (
      <span className="bg-red-50 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-md border border-red-100">
        ❌ Out of Stock
      </span>
    );
  }
  if (stockState === 'low_stock') {
    return (
      <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-amber-100">
        ⚠️ Only {available} left
      </span>
    );
  }
  return (
    <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-emerald-100">
      ✅ In Stock
    </span>
  );
};

// ─── Main Component ───────────────────────────────────────────
const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart, navigate, backendUrl, token, delivery_fee } = useContext(ShopContext);

  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [addingToCart, setAddingToCart] = useState(false);

  // Serviceability
  const [pincode, setPincode] = useState("");
  const [zoneInfo, setZoneInfo] = useState(null);
  const [zoneError, setZoneError] = useState("");
  const [zoneChecking, setZoneChecking] = useState(false);

  // ── Load product from context ──────────────────────────────
  useEffect(() => {
    const p = products.find(item => item._id === productId);
    if (p) {
      setProductData(p);
      setImage(p.image?.[0] || '');
      const def = pickDefaultVariant(p.variants || []);
      setSelectedVariant(def);
      setQuantity(1);
    }
  }, [productId, products]);

  // ── Serviceability check ───────────────────────────────────
  const checkZone = useCallback(async (pin) => {
    if (!pin || pin.length < 4) { setZoneInfo(null); setZoneError(''); return; }
    setZoneChecking(true);
    try {
      const res = await axios.post(`${backendUrl}/api/zone/check`, { pincode: pin });
      if (res.data.success) { setZoneInfo(res.data.zone); setZoneError(''); }
      else { setZoneInfo(null); setZoneError(res.data.message || 'Not deliverable to this pincode'); }
    } catch { setZoneInfo(null); setZoneError('Could not check serviceability'); }
    setZoneChecking(false);
  }, [backendUrl]);

  useEffect(() => {
    const t = setTimeout(() => checkZone(pincode), 600);
    return () => clearTimeout(t);
  }, [pincode, checkZone]);

  // ── Derived values from selected variant ──────────────────
  const price = selectedVariant?.price ?? productData?.price ?? 0;
  const compareAtPrice = selectedVariant?.compareAtPrice ?? productData?.salePrice ?? null;
  const discount = compareAtPrice && compareAtPrice > price
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) : 0;
  const availableStock = getAvailableStock(selectedVariant);
  const stockState = getStockState(selectedVariant);
  const canAddToCart = stockState === 'in_stock' || stockState === 'low_stock';
  const maxQty = availableStock < 999 ? availableStock : 99;

  // ── Add to cart ────────────────────────────────────────────
  const handleAddToCart = async () => {
    if (!selectedVariant) { toast.error('Please select a size/weight'); return; }
    if (!canAddToCart) { toast.error('This variant is out of stock'); return; }
    setAddingToCart(true);
    try {
      await addToCart(productData._id, selectedVariant._id.toString(), quantity);
      toast.success(`Added ${quantity} × ${productData.name} (${selectedVariant.label}) to cart`);
    } catch { toast.error('Failed to add to cart'); }
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/place-order');
  };

  const handleVariantSelect = (variant) => {
    const state = getStockState(variant);
    if (state === 'unavailable') return; // can't select inactive variants
    setSelectedVariant(variant);
    setQuantity(1); // reset qty on variant change
  };

  if (!productData) return (
    <div className="min-h-[80vh] flex justify-center items-center">
      <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { rating, reviews, likes } = getPopularity(productData.name);
  const images = productData.image?.length > 0 ? productData.image
    : ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'];

  return (
    <div className="border-t-2 pt-8 pb-24 sm:pb-20 transition-opacity ease-in duration-500 opacity-100 max-w-6xl mx-auto">

      {/* ── Breadcrumb ── */}
      <p className="text-xs text-gray-400 mb-4 font-medium">
        <span className="hover:text-emerald-600 cursor-pointer" onClick={() => navigate('/')}>Home</span>
        {' › '}
        <span className="hover:text-emerald-600 cursor-pointer" onClick={() => navigate('/collection')}>{productData.category}</span>
        {' › '}
        <span className="text-gray-600">{productData.name}</span>
      </p>

      {/* ── Main two-column layout ── */}
      <div className="flex gap-8 sm:gap-12 flex-col sm:flex-row bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 mb-10">

        {/* Left: Image Gallery */}
        <div className="flex-1 flex flex-col-reverse gap-4 sm:flex-row">
          <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-auto justify-start sm:w-[20%] w-full gap-3">
            {images.map((item, i) => (
              <img key={i} onClick={() => setImage(item)} src={item}
                className={`w-[22%] sm:w-full flex-shrink-0 cursor-pointer object-cover aspect-square rounded-xl transition-all duration-300 border-2 ${image===item?'border-emerald-500 shadow-md ring-2 ring-emerald-100':'border-gray-100 hover:border-emerald-300 opacity-70 hover:opacity-100'}`}
                alt={`${productData.name} view ${i+1}`} />
            ))}
          </div>

          <div className="w-full sm:w-[80%] rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 relative group aspect-square">
            <img src={image || images[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={productData.name} />
            {productData.bestseller && (
              <span className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs px-3 py-1.5 rounded-full shadow-lg">🔥 Bestseller</span>
            )}
            {discount > 0 && (
              <span className="absolute top-4 right-4 bg-emerald-600 text-white font-bold text-xs px-2.5 py-1.5 rounded-full shadow-lg">{discount}% OFF</span>
            )}
            {!canAddToCart && (
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                <span className="bg-white text-gray-800 font-bold text-sm px-5 py-2 rounded-full shadow-lg">Out of Stock</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="flex-1 flex flex-col pt-2">

          {/* Name + brand */}
          <h1 className="font-bold text-3xl text-gray-800 leading-tight">{productData.name}</h1>
          {productData.brand && (
            <p className="text-sm text-gray-400 mt-1">by <span className="font-semibold text-gray-600">{productData.brand}</span></p>
          )}

          {/* Rating */}
          <div className="flex items-center gap-3 mt-3">
            <StarRating rating={rating} />
            <span className="text-sm font-bold text-amber-500">{rating}</span>
            <span className="text-xs text-gray-500">({reviews} reviews)</span>
            <span className="text-xs text-gray-400">· ❤️ {likes.toLocaleString()}</span>
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-emerald-100">⚡ 10 Min Delivery</span>
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-blue-100">🥬 100% Fresh</span>
            <StockBadge stockState={stockState} available={availableStock} />
          </div>

          {/* Price — always from selected variant */}
          <div className="mt-6 flex items-baseline gap-3 flex-wrap">
            <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
              <span className="text-2xl text-emerald-600 mr-1">{currency}</span>{price}
            </p>
            {compareAtPrice && compareAtPrice > price && (
              <>
                <p className="text-xl text-gray-400 line-through">{currency}{compareAtPrice}</p>
                <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{discount}% off</span>
              </>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide font-medium">Inclusive of all taxes</p>

          <p className="mt-4 text-gray-600 text-sm leading-relaxed line-clamp-2">{productData.description}</p>

          {/* ── Variant Selector — always shown for grocery products ── */}
          <div className="mt-7">
            <div className="flex items-center gap-2 mb-3">
              <p className="font-semibold text-gray-800 text-sm">Pack / Weight / Quantity</p>
              {selectedVariant && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  {selectedVariant.label} selected
                </span>
              )}
            </div>

            {productData.variants && productData.variants.length > 0 ? (
              <div className="flex flex-wrap gap-2.5">
                {productData.variants.map((variant, idx) => {
                  const vState = getStockState(variant);
                  const isOutOfStock = vState === 'out_of_stock' || vState === 'unavailable';
                  // Robust ID comparison — handles both ObjectId and string IDs
                  const isSelected = selectedVariant &&
                    (selectedVariant._id?.toString() === variant._id?.toString() ||
                     selectedVariant._id === variant._id);

                  return (
                    <button
                      key={variant._id || idx}
                      onClick={() => handleVariantSelect(variant)}
                      className={`relative flex flex-col items-center min-w-[72px] px-4 py-2.5 rounded-xl border-2 font-medium text-sm transition-all duration-200 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 shadow-sm ring-1 ring-emerald-200'
                          : isOutOfStock
                          ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                          : 'border-gray-200 bg-white hover:border-emerald-400 hover:bg-emerald-50 cursor-pointer'
                      }`}
                    >
                      {/* Weight/pack label */}
                      <span className={`text-sm font-bold ${isSelected ? 'text-emerald-700' : isOutOfStock ? 'text-gray-400' : 'text-gray-700'}`}>
                        {variant.label}
                      </span>
                      {/* Price per variant */}
                      <span className={`text-xs font-semibold mt-0.5 ${isSelected ? 'text-emerald-600' : isOutOfStock ? 'text-gray-400' : 'text-gray-500'}`}>
                        {currency}{variant.price}
                      </span>
                      {/* Out of stock badge */}
                      {isOutOfStock && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[9px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-sm">
                          Out of Stock
                        </span>
                      )}
                      {/* Selected checkmark */}
                      {isSelected && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center shadow">
                          <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                          </svg>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">No size options available</p>
            )}

            {/* Selected variant details */}
            {selectedVariant && (
              <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                <span>You are buying: <span className="font-bold text-gray-700">{productData.name} — {selectedVariant.label}</span></span>
                {selectedVariant.sku && <span className="font-mono text-gray-400">SKU: {selectedVariant.sku}</span>}
              </div>
            )}
          </div>

          {/* ── Quantity selector ── */}
          {canAddToCart && (
            <div className="mt-6 flex items-center gap-3">
              <p className="text-sm font-semibold text-gray-700">Qty:</p>
              <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg">−</button>
                <span className="w-10 text-center font-bold text-gray-800 text-sm">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg">+</button>
              </div>
              {availableStock < 999 && (
                <span className="text-xs text-gray-400">{availableStock} available</span>
              )}
            </div>
          )}

          {/* ── Add to Cart / Buy Now ── */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button onClick={handleAddToCart} disabled={!canAddToCart || addingToCart}
              className="flex-1 bg-white border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:shadow-md font-bold text-sm px-8 py-4 transition-all rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400">
              {addingToCart
                ? <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                : <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                  </svg>
              }
              {!canAddToCart ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button onClick={handleBuyNow} disabled={!canAddToCart || addingToCart}
              className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg font-bold text-sm px-8 py-4 transition-all rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400">
              Buy Now
            </button>
          </div>

          {/* ── Delivery / Serviceability ── */}
          <div className="mt-6 bg-gray-50 border border-gray-100 rounded-xl p-4">
            <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">⚡ Check Delivery</p>
            <div className="flex gap-2">
              <input
                value={pincode}
                onChange={e => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter pincode"
                className="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 bg-white"
              />
              {zoneChecking && <div className="w-9 h-9 flex items-center justify-center"><div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}
            </div>
            {!zoneChecking && zoneInfo && (
              <div className="mt-2 flex items-center gap-2 text-xs text-emerald-700 font-medium">
                <span>✅</span>
                <span>Delivery available · ₹{zoneInfo.deliveryFee} fee · ~{zoneInfo.etaMinutes} min</span>
              </div>
            )}
            {!zoneChecking && zoneError && (
              <p className="mt-2 text-xs text-red-500 font-medium">❌ {zoneError}</p>
            )}
            {!pincode && (
              <p className="mt-2 text-xs text-gray-400">Enter your pincode to check delivery availability</p>
            )}
          </div>

          {/* ── Trust signals ── */}
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
              <span className="w-8 h-8 rounded-full bg-red-100 text-red-500 flex items-center justify-center flex-shrink-0">❤️</span>
              <p><span className="font-bold text-gray-800">{likes.toLocaleString()}</span> people liked this</p>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center flex-shrink-0">🛡️</span>
              <p>Easy return & exchange policy within 7 days</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="mb-12">
        <div className="flex border-b border-gray-200 gap-8">
          {[['description','Description'],['reviews',`Reviews (${reviews})`]].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-4 text-base font-bold transition-colors relative ${activeTab===tab?'text-emerald-600':'text-gray-500 hover:text-gray-800'}`}>
              {label}
              {activeTab===tab && <span className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 rounded-t-lg" />}
            </button>
          ))}
        </div>
        <div className="pt-6">
          {activeTab === 'description' ? (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-gray-600 leading-relaxed space-y-4">
              <p>{productData.description}</p>
              <p>All our products are sourced directly from trusted local farmers and suppliers, ensuring maximum freshness and nutritional value. Each item is rigorously quality-checked before packaging.</p>
              <p>We follow strict cold-chain standards to maintain product freshness during delivery. Best consumed within the recommended shelf life. Store in a cool, dry place or refrigerate as directed.</p>
              {/* Available sizes summary */}
              {productData.variants && productData.variants.length > 1 && (
                <div className="pt-2 border-t border-gray-100">
                  <p className="font-semibold text-gray-700 text-sm mb-2">Available Sizes</p>
                  <div className="flex flex-wrap gap-2">
                    {productData.variants.map(v => {
                      const vState = getStockState(v);
                      const unavail = vState === 'out_of_stock' || vState === 'unavailable';
                      return (
                        <span key={v._id} className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${unavail ? 'border-gray-200 text-gray-400 bg-gray-50' : 'border-emerald-200 text-emerald-700 bg-emerald-50'}`}>
                          {v.label} — {currency}{v.price}
                          {unavail && <span className="ml-1 text-red-400">(Out of Stock)</span>}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-gray-600">
              <div className="flex flex-col gap-6">
                {[
                  ['Rahul M.', 5, 'Absolutely fresh and great quality! Delivered within 10 minutes just as promised. Highly recommend ordering groceries from here.'],
                  ['Priya S.', 4, 'Good quality produce, packaging was intact. Will definitely buy again. A slight delay in delivery but product was excellent.'],
                  ['Amit K.', 4.5, 'Value for money! The discounts are good and the freshness is comparable to a local mandi. App interface is very beautiful.'],
                ].map(([name, r, text]) => (
                  <div key={name} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-gray-800">{name}</span>
                      <StarRating rating={r} />
                    </div>
                    <p className="text-sm">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Related Products ── */}
      <RelatedProduct category={productData.category} subCategory={productData.subCategory} />

      {/* ── Mobile sticky CTA ── */}
      <div className="fixed bottom-0 left-0 right-0 sm:hidden bg-white border-t border-gray-200 px-4 py-3 z-40 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 truncate">{productData.name}</p>
            <p className="font-extrabold text-emerald-600 text-lg leading-tight">
              {currency}{price}
              {selectedVariant && <span className="text-xs font-semibold text-gray-400 ml-1">· {selectedVariant.label}</span>}
            </p>
          </div>
          <button onClick={handleAddToCart} disabled={!canAddToCart || addingToCart}
            className="flex-shrink-0 bg-emerald-600 text-white font-bold text-sm px-6 py-3 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400 flex items-center gap-2">
            {addingToCart
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : null
            }
            {!canAddToCart ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Product;

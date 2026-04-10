import React, { useContext, useState, useRef, useEffect } from "react";
import { assets } from "../assets/assets";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import AddressPicker from "./AddressPicker";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [addressPickerOpen, setAddressPickerOpen] = useState(false);
  const inputRef = useRef(null);
  const addressBtnRef = useRef(null);
  const navigate = useNavigate();

  const { search, setSearch, getCartCount, token, setToken, setCartItems, deliveryAddress } = useContext(ShopContext);

  // Auto-focus when search bar opens
  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [searchOpen]);

  const handleSearch = () => {
    const q = searchValue.trim();
    if (!q) return;
    setSearch(q);
    navigate("/collection");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
    if (e.key === "Escape") closeSearch();
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchValue("");
    setSearch("");
  };

  const handleChange = (e) => {
    setSearchValue(e.target.value);
    setSearch(e.target.value);
  };

  // Display text for the address button
  const addressLabel = deliveryAddress
    ? (deliveryAddress.label || deliveryAddress.city || 'Location')
    : 'Select location';

  const addressSub = deliveryAddress
    ? [deliveryAddress.street, deliveryAddress.city].filter(Boolean).join(', ').slice(0, 30) || ''
    : 'Where to deliver?';

  return (
    <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="flex items-center h-16 px-4 sm:px-[5%] md:px-[7%] lg:px-[9%] font-medium gap-3">

        {/* ── Logo ── */}
        <Link
          to="/"
          className={`flex items-center gap-2 flex-shrink-0 transition-all duration-300 ${searchOpen ? "hidden sm:flex" : "flex"}`}
        >
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-md">G</div>
          <span className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">
            FreshCart
          </span>
        </Link>

        {/* Divider */}
        <div className="hidden sm:block h-6 w-px bg-gray-200 flex-shrink-0" />

        {/* ── Address Picker (right of logo) ── */}
        <div className={`relative flex-shrink-0 transition-all duration-300 ${searchOpen ? 'hidden sm:block' : 'block'}`} ref={addressBtnRef}>
          <button
            onClick={() => setAddressPickerOpen(v => !v)}
            className="flex items-center gap-2 group max-w-[160px] sm:max-w-[200px]"
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors
              ${deliveryAddress ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="text-left min-w-0 hidden sm:block">
              <div className="flex items-center gap-1">
                <p className={`text-xs font-extrabold truncate ${deliveryAddress ? 'text-emerald-600' : 'text-gray-700'}`}>
                  {addressLabel}
                </p>
                <svg className={`w-3 h-3 flex-shrink-0 text-gray-400 transition-transform ${addressPickerOpen ? 'rotate-180' : ''}`}
                  fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              <p className="text-[10px] text-gray-400 truncate max-w-[120px]">{addressSub}</p>
            </div>
          </button>

          {addressPickerOpen && (
            <AddressPicker onClose={() => setAddressPickerOpen(false)} />
          )}
        </div>

        {/* ── Nav Links (centered via flex-1) ── */}
        <ul className={`hidden sm:flex flex-1 justify-center gap-6 text-sm text-gray-600 font-semibold transition-all duration-300 ${searchOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
          <NavLink to="/" className={({ isActive }) => `hover:text-emerald-600 transition-colors ${isActive ? "text-emerald-600" : ""}`}>
            HOME
          </NavLink>
          <NavLink to="/collection" className={({ isActive }) => `hover:text-emerald-600 transition-colors ${isActive ? "text-emerald-600" : ""}`}>
            GROCERIES
          </NavLink>
        </ul>

        {/* ── Right Side Icons ── */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">

          {/* ── Inline Expanding Search ── */}
          <div className={`flex items-center transition-all duration-300 ease-in-out overflow-hidden rounded-2xl border-2 
            ${searchOpen 
              ? "w-48 sm:w-80 border-emerald-400 bg-emerald-50 shadow-sm" 
              : "w-9 h-9 border-transparent hover:border-gray-200 hover:bg-gray-100"}`}
          >
            <button
              type="button"
              onClick={() => searchOpen ? handleSearch() : setSearchOpen(true)}
              className={`flex-shrink-0 flex items-center justify-center transition-colors
                ${searchOpen ? "w-9 h-9 text-emerald-600 pl-2" : "w-full h-full text-gray-500 hover:text-emerald-600"}`}
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <input
              ref={inputRef}
              type="text"
              value={searchValue}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="Search groceries..."
              className={`bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 font-medium transition-all duration-300
                ${searchOpen ? "flex-1 opacity-100 ml-2 w-auto" : "w-0 opacity-0"}`}
            />
            {searchOpen && (
              <button
                type="button"
                onClick={closeSearch}
                className="flex-shrink-0 mr-2 ml-1 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Close search"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Profile */}
          <button
            onClick={() => token ? navigate("/profile") : navigate("/login")}
            className="w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <img src={assets.profile_icon} className="w-5" alt="Profile" />
          </button>

          {/* Cart */}
          <Link to="/cart" className="relative w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors group flex-shrink-0">
            <img src={assets.cart_icon} className="w-5 transition-transform group-hover:scale-110" alt="Cart" />
            {getCartCount() > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-red-500 text-white rounded-full text-[10px] font-extrabold shadow border-2 border-white">
                {getCartCount()}
              </span>
            )}
          </Link>

          {/* Mobile burger */}
          <button
            onClick={() => setMobileMenuOpen(v => !v)}
            className="sm:hidden w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              {mobileMenuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <div className={`sm:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white border-t border-gray-100 ${mobileMenuOpen ? "max-h-56 opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="flex flex-col px-5 py-3 gap-1">
          <NavLink to="/" onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `py-2.5 px-3 rounded-xl font-semibold text-sm transition-colors ${isActive ? "text-emerald-600 bg-emerald-50" : "text-gray-700 hover:bg-gray-100"}`}>
            🏠 Home
          </NavLink>
          <NavLink to="/collection" onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `py-2.5 px-3 rounded-xl font-semibold text-sm transition-colors ${isActive ? "text-emerald-600 bg-emerald-50" : "text-gray-700 hover:bg-gray-100"}`}>
            🛒 Groceries
          </NavLink>
          <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `py-2.5 px-3 rounded-xl font-semibold text-sm transition-colors ${isActive ? "text-emerald-600 bg-emerald-50" : "text-gray-700 hover:bg-gray-100"}`}>
            📦 My Orders
          </NavLink>
          {/* Mobile address section */}
          <button
            onClick={() => { setAddressPickerOpen(v => !v); setMobileMenuOpen(false); }}
            className="flex items-center gap-2 py-2.5 px-3 rounded-xl text-sm text-gray-700 hover:bg-gray-100 font-semibold"
          >
            📍 {deliveryAddress ? `Delivering to ${addressLabel}` : 'Select delivery location'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;

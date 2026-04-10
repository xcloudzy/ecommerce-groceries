import React, { useContext, useState } from "react";
import { assets } from "../assets/assets";
import { Link, NavLink } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";

const Navbar = () => {
  const [visible, setVisible] = useState(false);

  const {
    setShowSearch,
    getCartCount,
    navigate,
    token,
    setToken,
    setCartItems,
  } = useContext(ShopContext);

  const logout = () => {
    navigate("/login");
    localStorage.removeItem("token");
    setToken("");
    setCartItems({});
  };

  return (
    <div className="flex items-center justify-between py-5 px-4 sm:px-6 md:px-8 font-medium border-b border-gray-100 mb-6 sticky top-0 bg-white/80 backdrop-blur-md z-50 transition-all">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">G</div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-800 bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">FreshCart</h1>
      </Link>

      <ul className="hidden sm:flex gap-6 text-sm text-gray-600 font-semibold">
        <NavLink to="/" className="flex flex-col items-center gap-1 hover:text-emerald-600 transition-colors">
          <p>HOME</p>
          <hr className="w-2/4 border-none h-[2px] bg-emerald-500 hidden" />
        </NavLink>
        <NavLink to="/collection" className="flex flex-col items-center gap-1 hover:text-emerald-600 transition-colors">
          <p>GROCERIES</p>
          <hr className="w-2/4 border-none h-[2px] bg-emerald-500 hidden" />
        </NavLink>
      </ul>

      <div className="flex items-center gap-6">
        <img
          onClick={() => setShowSearch(true)}
          src={assets.search_icon}
          className="w-5 cursor-pointer"
          alt=""
        />

        <div className="group relative">
          <img
            onClick={() => (token ? null : navigate("/login"))}
            src={assets.profile_icon}
            className="w-5 cursor-pointer"
            alt=""
          />
          {/* Drop down */}
          {token && (
            <div className="group-hover:block hidden absolute dropdown-menu right-0 pt-4">
              <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 text-gray-500 rounded">
                <p onClick={()=>navigate('/profile')} className="cursor-pointer hover:text-black">My Profile</p>
                <p onClick={()=>navigate('/orders')} className="cursor-pointer hover:text-black">Orders</p>
                <p onClick={logout} className="cursor-pointer hover:text-black">
                  Logout
                </p>
              </div>
            </div>
          )}
        </div>
        <Link to="/cart" className="relative group flex items-center justify-center">
          <img src={assets.cart_icon} className="w-6 min-w-6 transition-transform group-hover:scale-110" alt="" />
          <p className="absolute -right-2 -bottom-2 w-5 h-5 flex items-center justify-center text-center bg-red-500 text-white rounded-full text-[10px] font-bold shadow-md border-2 border-white">
            {getCartCount()}
          </p>
        </Link>
        <img
          onClick={() => setVisible(true)}
          src={assets.menu_icon}
          className="w-5 cursor-pointer sm:hidden"
          alt=""
        />
      </div>

      <div
        className={`absolute top-0 bottom-0 right-0 overflow-hidden bg-white transition-all ${
          visible ? "w-full" : "w-0"
        }`}
      >
        <div className="flex flex-col text-gray-600">
          <div
            onClick={() => setVisible(false)}
            className="flex items-center gap-4 p-3 cursor-pointer"
          >
            <img className="h-4 rotate-180" src={assets.dropdown_icon} alt="" />
            <p>Back</p>
          </div>
          <NavLink
            onClick={() => setVisible(false)}
            className="py-2 pl-6 borders"
            to="/"
          >
            HOME
          </NavLink>
          <NavLink
            onClick={() => setVisible(false)}
            className="py-2 pl-6 borders"
            to="/collection"
          >
            COLLECTIONS
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Navbar;

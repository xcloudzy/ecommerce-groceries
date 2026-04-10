import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div>
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        <div>
          <h1 className="mb-5 text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">🛒 FreshCart</h1>
          <p className="w-full md:w-2/3 text-gray-600">
            FreshCart delivers the freshest groceries, fruits, vegetables, dairy, and bakery items straight to your doorstep in under 10 minutes. Sourced from trusted local farms and suppliers.
          </p>
        </div>

        <div>
          <p className="text-xl font-medium mb-5">QUICK LINKS</p>
          <ul className="flex flex-col gap-1 text-gray-600">
            <li className="hover:text-emerald-600 cursor-pointer">Home</li>
            <li className="hover:text-emerald-600 cursor-pointer">Groceries</li>
            <li className="hover:text-emerald-600 cursor-pointer">My Orders</li>
            <li className="hover:text-emerald-600 cursor-pointer">Privacy Policy</li>
          </ul>
        </div>

        <div>
          <p className="text-xl font-medium mb-5">GET IN TOUCH</p>
          <div className="flex flex-col gap-1 text-gray-600">
            <p>📞 +91-776-013-7012</p>
            <p>✉️ support@freshcart.in</p>
            <p>📍 Mumbai, Maharashtra, India</p>
          </div>
        </div>
      </div>

      <div>
        <hr />
        <p className="py-5 text-sm text-center text-gray-500">Copyright 2024 © FreshCart — All rights reserved</p>
      </div>

    </div>
  );
};

export default Footer;

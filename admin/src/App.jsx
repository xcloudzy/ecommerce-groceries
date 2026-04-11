import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Add from "./pages/Add";
import List from "./pages/List";
import EditProduct from "./pages/EditProduct";
import Users from "./pages/Users";
import Admins from "./pages/Admins";
import Settings from "./pages/Settings";
import Inventory from "./pages/Inventory";
import Coupons from "./pages/Coupons";
import Brands from "./pages/Brands";
import Categories from "./pages/Categories";
import Banners from "./pages/Banners";
import DeliveryZones from "./pages/DeliveryZones";
import Reports from "./pages/Reports";
import OrderDetail from "./pages/OrderDetail";
import AuditLogs from "./pages/AuditLogs";
import ModerationQueue from "./pages/ModerationQueue";

export const backendUrl = import.meta.env.VITE_BACKEND_URL;
export const currency = "₹";

const App = () => {
  const [token, setToken]   = useState(localStorage.getItem('adminToken') || '');
  const [adminInfo, setAdminInfo] = useState(null);

  useEffect(() => {
    if (token) localStorage.setItem('adminToken', token);
    else localStorage.removeItem('adminToken');
  }, [token]);

  useEffect(() => {
    if (!token) { setAdminInfo(null); return; }
    axios.get(backendUrl + '/api/admin/profile', { headers: { token } })
      .then(res => { if (res.data.success) setAdminInfo(res.data.admin); else logout(); })
      .catch(() => logout());
  }, [token]);

  const logout = () => { setToken(''); setAdminInfo(null); };
  const isSuperAdmin = adminInfo?.role === 'superadmin';

  if (!token) return (
    <>
      <ToastContainer position="top-center" autoClose={2000} theme="dark" />
      <Login setToken={setToken} setAdminInfo={setAdminInfo} />
    </>
  );

  return (
    <div className="flex h-screen bg-[#0a0a0f] text-slate-200 overflow-hidden">
      <ToastContainer position="top-right" autoClose={2500} theme="dark" />
      <Sidebar isSuperAdmin={isSuperAdmin} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Navbar adminInfo={adminInfo} logout={logout} />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"      element={<Dashboard token={token} />} />
            <Route path="/orders"         element={<Orders token={token} />} />
            <Route path="/orders/:orderId" element={<OrderDetail token={token} />} />
            <Route path="/products"       element={<List token={token} isSuperAdmin={isSuperAdmin} />} />
            <Route path="/products/edit/:productId" element={<EditProduct token={token} />} />
            <Route path="/add"            element={<Add token={token} />} />
            <Route path="/inventory"      element={<Inventory token={token} />} />
            <Route path="/coupons"        element={<Coupons token={token} />} />
            <Route path="/brands"         element={<Brands token={token} />} />
            <Route path="/categories"     element={<Categories token={token} />} />
            <Route path="/banners"        element={<Banners token={token} />} />
            <Route path="/zones"          element={<DeliveryZones token={token} />} />
            <Route path="/reports"        element={<Reports token={token} />} />
            <Route path="/moderation"     element={<ModerationQueue token={token} />} />
            {isSuperAdmin && <Route path="/audit-logs" element={<AuditLogs token={token} />} />}
            {isSuperAdmin && <Route path="/users"      element={<Users token={token} />} />}
            {isSuperAdmin && <Route path="/admins"     element={<Admins token={token} adminInfo={adminInfo} />} />}
            {isSuperAdmin && <Route path="/settings"   element={<Settings token={token} />} />}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default App;

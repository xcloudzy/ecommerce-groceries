import React, { useContext, useEffect, useRef, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const AddressPicker = ({ onClose }) => {
  const { token, backendUrl, deliveryAddress, setDeliveryAddress, navigate } = useContext(ShopContext);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [gpsLoading, setGpsLoading] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handle = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // Load saved addresses if logged in
  useEffect(() => {
    if (!token) return;
    axios.post(backendUrl + '/api/user/profile', {}, { headers: { token } })
      .then(res => { if (res.data.success) setSavedAddresses(res.data.user.addresses || []); })
      .catch(() => {});
  }, [token]);

  const select = (addr) => {
    setDeliveryAddress(addr);
    toast.success(`Delivering to ${addr.label || addr.city}`);
    onClose();
  };

  const detectGPS = () => {
    if (!navigator.geolocation) { toast.error('GPS not supported'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const res = await axios.get(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const a = res.data.address;
          const addr = {
            label: 'Current Location',
            street: [a.road, a.suburb, a.neighbourhood].filter(Boolean).join(', ') || a.county || '',
            city: a.city || a.town || a.village || a.county || '',
            state: a.state || '',
            zipcode: a.postcode || '',
            country: a.country || '',
            lat, lng,
            isGPS: true,
          };
          select(addr);
        } catch {
          toast.error('Could not fetch address from GPS');
        }
        setGpsLoading(false);
      },
      () => { toast.error('Location access denied'); setGpsLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div
      ref={ref}
      className="absolute top-full left-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-[200] overflow-hidden"
      style={{ animation: 'slideDown 0.2s cubic-bezier(0.16,1,0.3,1)' }}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <p className="font-extrabold text-gray-800 text-sm">Select Delivery Location</p>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* GPS Button */}
      <div className="px-4 pt-4 pb-2">
        <button
          onClick={detectGPS}
          disabled={gpsLoading}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-400 transition-all text-emerald-700 font-bold text-sm disabled:opacity-60"
        >
          {gpsLoading ? (
            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          ) : (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
          {gpsLoading ? 'Detecting location…' : 'Use Current Location'}
        </button>
      </div>

      {/* Saved Addresses */}
      {!token ? (
        <div className="px-4 pb-4 pt-2">
          <div className="text-center py-4">
            <p className="text-sm text-gray-500 mb-3">Log in to use your saved addresses</p>
            <button
              onClick={() => { navigate('/login'); onClose(); }}
              className="bg-emerald-600 text-white text-sm font-bold px-6 py-2 rounded-xl hover:bg-emerald-700 transition"
            >
              Log In
            </button>
          </div>
        </div>
      ) : savedAddresses.length > 0 ? (
        <div className="pb-3">
          <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest px-4 py-2">Saved Addresses</p>
          <div className="divide-y divide-gray-50 max-h-56 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
            {savedAddresses.map(addr => (
              <button
                key={addr._id}
                onClick={() => select(addr)}
                className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-emerald-50 transition-colors text-left group
                  ${deliveryAddress?._id === addr._id ? 'bg-emerald-50' : ''}`}
              >
                <span className="text-xl flex-shrink-0 mt-0.5">
                  {addr.label === 'Home' ? '🏠' : addr.label === 'Work' ? '💼' : '📍'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-gray-800">{addr.label}</p>
                    {addr.isDefault && (
                      <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded-full">Default</span>
                    )}
                    {deliveryAddress?._id === addr._id && (
                      <span className="ml-auto text-emerald-500 text-xs font-bold">✓ Selected</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-0.5">
                    {[addr.street, addr.city].filter(Boolean).join(', ')}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Manage link */}
          <div className="px-4 pt-2 border-t border-gray-50">
            <button
              onClick={() => { navigate('/profile'); onClose(); }}
              className="text-xs text-emerald-600 font-bold hover:text-emerald-700 hover:underline"
            >
              + Manage Addresses
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 pb-4 pt-1 text-center">
          <p className="text-sm text-gray-400 mb-2">No saved addresses</p>
          <button
            onClick={() => { navigate('/profile'); onClose(); }}
            className="text-xs text-emerald-600 font-bold hover:underline"
          >
            + Add one in your profile
          </button>
        </div>
      )}
    </div>
  );
};

export default AddressPicker;

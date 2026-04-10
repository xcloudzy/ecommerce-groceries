import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import { useContext } from 'react';

const LABELS = ['Home', 'Work', 'Other'];

const empty = { label: 'Home', firstName: '', lastName: '', street: '', city: '', state: '', zipcode: '', country: 'India', phone: '', lat: null, lng: null, setDefault: false };

const inputClass = "w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors bg-gray-50 focus:bg-white placeholder-gray-400";

const AddressModal = ({ onClose, onSave, existingAddress = null }) => {
  const { backendUrl, token } = useContext(ShopContext);
  const [form, setForm] = useState(existingAddress ? { ...existingAddress, setDefault: existingAddress.isDefault } : empty);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // GPS: get coordinates then reverse-geocode via OpenStreetMap Nominatim (free, no key!)
  const detectGPS = () => {
    if (!navigator.geolocation) { toast.error('GPS not supported on this device'); return; }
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
          setForm(f => ({
            ...f,
            lat, lng,
            street:  [a.road, a.suburb, a.neighbourhood].filter(Boolean).join(', ') || a.county || '',
            city:    a.city || a.town || a.village || a.county || '',
            state:   a.state || '',
            zipcode: a.postcode || '',
            country: a.country || 'India',
          }));
          toast.success('Location detected! ✅');
        } catch {
          toast.error('Could not fetch address from location');
        }
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        toast.error('Location access denied. Please allow GPS permission.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.street.trim() || !form.city.trim() || !form.phone.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSaving(true);
    try {
      const endpoint = existingAddress
        ? backendUrl + '/api/user/address/update'
        : backendUrl + '/api/user/address/add';
      const payload = existingAddress
        ? { ...form, addressId: existingAddress._id }
        : form;
      const res = await axios.post(endpoint, payload, { headers: { token } });
      if (res.data.success) {
        toast.success(existingAddress ? 'Address updated!' : 'Address saved!');
        onSave(res.data.addresses);
        onClose();
      } else {
        toast.error(res.data.message);
      }
    } catch { toast.error('Failed to save address'); }
    setSaving(false);
  };

  // Prevent body scroll when modal open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-extrabold text-gray-800 text-lg">
            {existingAddress ? '✏️ Edit Address' : '📍 Add New Address'}
          </h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable form body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">

          {/* GPS Button */}
          <button
            type="button"
            onClick={detectGPS}
            disabled={gpsLoading}
            className="w-full flex items-center justify-center gap-3 border-2 border-emerald-300 bg-emerald-50 text-emerald-700 font-bold text-sm py-3.5 rounded-2xl hover:bg-emerald-100 hover:border-emerald-400 transition-all disabled:opacity-60"
          >
            {gpsLoading ? (
              <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
            {gpsLoading ? 'Detecting location…' : 'Use Current GPS Location'}
          </button>

          {/* GPS coordinates badge */}
          {form.lat && form.lng && (
            <div className="flex items-center gap-2 text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg font-medium border border-emerald-200">
              <span>📍</span>
              <span>GPS: {form.lat.toFixed(5)}, {form.lng.toFixed(5)}</span>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 text-xs text-gray-400 font-medium">
            <div className="flex-1 border-t border-gray-200" />
            <span>or enter manually</span>
            <div className="flex-1 border-t border-gray-200" />
          </div>

          {/* Label */}
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Address Type</label>
            <div className="flex gap-2">
              {LABELS.map(l => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, label: l }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                    form.label === l ? 'bg-emerald-500 text-white border-emerald-500' : 'border-gray-200 text-gray-600 hover:border-emerald-300'
                  }`}
                >{l}</button>
              ))}
            </div>
          </div>

          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">First Name *</label>
              <input name="firstName" value={form.firstName} onChange={onChange} placeholder="John" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Last Name</label>
              <input name="lastName" value={form.lastName} onChange={onChange} placeholder="Doe" className={inputClass} />
            </div>
          </div>

          {/* Street */}
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Street / Flat / Area *</label>
            <input name="street" value={form.street} onChange={onChange} placeholder="123, MG Road, Bandra West" className={inputClass} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">City *</label>
              <input name="city" value={form.city} onChange={onChange} placeholder="Mumbai" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">State</label>
              <input name="state" value={form.state} onChange={onChange} placeholder="Maharashtra" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Pincode</label>
              <input name="zipcode" value={form.zipcode} onChange={onChange} placeholder="400001" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Country</label>
              <input name="country" value={form.country} onChange={onChange} placeholder="India" className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Phone Number *</label>
            <input name="phone" value={form.phone} onChange={onChange} type="tel" placeholder="+91 98765 43210" className={inputClass} />
          </div>

          {/* Set as default */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div
              className={`w-11 h-6 rounded-full transition-colors duration-200 flex items-center px-0.5 ${form.setDefault ? 'bg-emerald-500' : 'bg-gray-200'}`}
              onClick={() => setForm(f => ({ ...f, setDefault: !f.setDefault }))}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${form.setDefault ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <span className="text-sm font-semibold text-gray-700">Set as default delivery address</span>
          </label>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3.5 rounded-2xl border-2 border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-2 flex-grow py-3.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
            {saving ? 'Saving…' : (existingAddress ? 'Update Address' : 'Save Address')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;

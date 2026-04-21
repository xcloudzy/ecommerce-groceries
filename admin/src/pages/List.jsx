import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';
import { useNavigate } from 'react-router-dom';

export default function List({ token, isSuperAdmin }) {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => { loadProducts(); }, []);
  useEffect(() => {
    let list = products;
    if (catFilter !== 'All') list = list.filter(p => p.category === catFilter);
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [products, search, catFilter]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/product/list?adminAll=true');
      if (res.data.success) setProducts(res.data.products);
    } catch {}
    setLoading(false);
  };

  const deleteProduct = async (id) => {
    if (!isSuperAdmin) return toast.error('SuperAdmin access required');
    if (!window.confirm('Delete this product?')) return;
    try {
      const res = await axios.post(backendUrl + '/api/product/remove', { id }, { headers: { token } });
      if (res.data.success) { toast.success('Deleted'); setProducts(prev => prev.filter(p => p._id !== id)); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
  };

  const exportCSV = () => {
    if (!products.length) return;
    const rows = [
      ['Name','Category','Brand','Variants','Min Price','Total Stock','Status'],
      ...products.map(p => {
        const firstV = p.variants?.[0];
        const minPrice = p.variants?.length > 0 ? Math.min(...p.variants.map(v => v.price)) : (p.price ?? '');
        const totalStock = p.variants?.length > 0 ? p.variants.reduce((s, v) => s + (v.stock || 0), 0) : (p.stock ?? '');
        return [p.name, p.category, p.brand || '', p.variants?.length || 1, minPrice, totalStock, p.isActive ? 'Active' : 'Inactive'];
      })
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type:'text/csv' }));
    a.download = `products-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    toast.success('Exported');
  };

  const cats = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-title">Products <span className="text-slate-600 font-normal text-base">({filtered.length})</span></h1>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-secondary btn-sm">Export CSV</button>
          <button onClick={() => navigate('/add')} className="btn-primary btn-sm">+ Add Product</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" className="field w-56 py-2" />
        <div className="flex gap-1 flex-wrap">
          {cats.map(c => (
            <button key={c} onClick={() => setCatFilter(c)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${catFilter===c ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'text-slate-500 hover:text-slate-300 border border-white/[0.06]'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="spinner-page" /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map(product => (
            <div key={product._id} className="card-hover overflow-hidden group">
              <div className="relative aspect-square bg-[#16161f]">
                <img src={product.image?.[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                {product.bestseller && <span className="absolute top-2 left-2 badge badge-amber text-[9px]">⭐ Best</span>}
                {!product.isActive && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="badge badge-gray text-[10px]">Inactive</span></div>}
              </div>
              <div className="p-3 space-y-2">
                <p className="text-white text-xs font-semibold truncate">{product.name}</p>
                <p className="text-slate-500 text-[10px]">{product.category}</p>
                {/* Price and stock from variants (new) or legacy flat fields */}
                {(() => {
                  const firstVariant = product.variants?.[0];
                  const displayPrice = firstVariant?.price ?? product.price;
                  const totalStock = product.variants?.length > 0
                    ? product.variants.reduce((sum, v) => sum + (v.stock || 0), 0)
                    : (product.stock ?? null);
                  const variantCount = product.variants?.length || 0;
                  return (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-emerald-400 font-bold text-sm">
                            {displayPrice != null ? `${currency}${displayPrice}` : '—'}
                          </p>
                          {variantCount > 1 && (
                            <p className="text-slate-600 text-[9px]">{variantCount} variants</p>
                          )}
                        </div>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          totalStock === 0 ? 'bg-red-500/20 text-red-400' :
                          totalStock != null && totalStock <= 10 ? 'bg-amber-500/20 text-amber-400' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {totalStock === 0 ? 'Out' : totalStock != null ? `${totalStock}` : 'In Stock'}
                        </span>
                      </div>
                    </>
                  );
                })()}
                <div className="flex gap-1.5 pt-1">
                  <button onClick={() => navigate(`/products/edit/${product._id}`)}
                    className="flex-1 text-[10px] font-semibold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 py-1.5 rounded-lg transition-colors">
                    Edit
                  </button>
                  {isSuperAdmin && (
                    <button onClick={() => deleteProduct(product._id)}
                      className="flex-1 text-[10px] font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 py-1.5 rounded-lg transition-colors">
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="col-span-5 text-center py-16 text-slate-600">No products found</div>}
        </div>
      )}
    </div>
  );
}

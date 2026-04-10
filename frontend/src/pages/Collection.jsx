import React, { useEffect, useState, useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";

const CATEGORIES = ["Fruits", "Vegetables", "Dairy & Eggs", "Bakery", "Beverages"];

const SUBCATEGORIES = {
  Fruits:         ["Fresh"],
  Vegetables:     ["Fresh", "Leafy Greens", "Root Vegetables"],
  "Dairy & Eggs": ["Milk", "Eggs", "Yogurt", "Cheese"],
  Bakery:         ["Bread", "Pastry", "Muffins"],
  Beverages:      ["Coffee", "Tea", "Juice", "Water"],
};

const CATEGORY_ICONS = {
  Fruits:         "🍎",
  Vegetables:     "🥦",
  "Dairy & Eggs": "🥛",
  Bakery:         "🍞",
  Beverages:      "☕",
};

// ── Fuzzy Search Engine ──────────────────────────────────────
// Levenshtein edit distance between two strings
const levenshtein = (a, b) => {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[m][n];
};

// Returns a relevance score (higher = better match, -1 = no match)
//   3  →  exact substring match
//   2  →  name starts with query
//   1  →  any word in name contains any word from query
//   0  →  fuzzy / typo match (edit-distance ≤ threshold)
//  -1  →  no match
const fuzzyScore = (query, product) => {
  const q  = query.trim().toLowerCase();
  const name = product.name.toLowerCase();
  const cat  = (product.category || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();
  const combined = `${name} ${cat} ${desc}`;

  // 3 — exact substring
  if (combined.includes(q)) return 3;

  // 2 — name starts with query
  if (name.startsWith(q)) return 2;

  // Split into words for word-level matching
  const qWords   = q.split(/\s+/).filter(Boolean);
  const nameWords = name.split(/[\s,&-]+/).filter(Boolean);

  // 1 — any query word is a substring of any product word (handles prefixes)
  const wordContains = qWords.some(qw =>
    nameWords.some(nw => nw.includes(qw) || qw.includes(nw))
  );
  if (wordContains) return 1;

  // 0 — fuzzy typo tolerance per word (allow ~1 error per 3 chars)
  const fuzzyHit = qWords.some(qw =>
    nameWords.some(nw => {
      const maxDist = Math.max(1, Math.floor(Math.min(qw.length, nw.length) / 3));
      return levenshtein(qw, nw) <= maxDist;
    })
  );
  if (fuzzyHit) return 0;

  return -1; // no match at all
};
// ─────────────────────────────────────────────────────────────

const Collection = () => {
  const { products, search, setSearch } = useContext(ShopContext);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState([]);
  const [sortType, setSortType] = useState("relevant");
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const toggleCategory = (cat) => {
    setCategory(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const applyFilter = () => {
    let copy = products.slice();

    if (search && search.trim()) {
      // Score every product and keep only those with a match
      const scored = copy
        .map(p => ({ product: p, score: fuzzyScore(search, p) }))
        .filter(({ score }) => score >= 0);

      // Sort by relevance (highest score first), then apply user's chosen sort on ties
      scored.sort((a, b) => b.score - a.score);
      copy = scored.map(({ product }) => product);
    }

    if (category.length > 0) {
      copy = copy.filter(p => category.includes(p.category));
    }

    // Apply user sort (skip when search is active so relevance order is preserved)
    if (!search || !search.trim()) {
      switch (sortType) {
        case "low-high": copy.sort((a, b) => a.price - b.price); break;
        case "high-low": copy.sort((a, b) => b.price - a.price); break;
        case "popular":  copy.sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0)); break;
        default: break;
      }
    }

    setFilterProducts(copy);
  };

  useEffect(() => { applyFilter(); }, [category, sortType, search, products]);

  const activeCategories = category.length === 0 ? CATEGORIES : category;
  const subCategorySet = activeCategories.flatMap(c => SUBCATEGORIES[c] || []);
  const uniqueSubs = [...new Set(subCategorySet)];

  return (
    <div className="pt-8 pb-20 border-t border-gray-100">

      {/* ── Page Header ─────────────────────────────────── */}
      <div className="mb-8">
        {search ? (
          <>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 tracking-tight">
                🔍 Results for <span className="text-emerald-600">"{search}"</span>
              </h1>
              <button
                onClick={() => setSearch("")}
                className="text-xs font-bold text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-full transition-colors"
              >
                ✕ Clear
              </button>
            </div>
            <p className="text-gray-500 text-sm mt-1">{filterProducts.length} product{filterProducts.length !== 1 ? "s" : ""} found</p>
          </>
        ) : (
          <>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 tracking-tight">🛒 All Groceries</h1>
            <p className="text-gray-500 text-sm mt-1">
              {filterProducts.length} item{filterProducts.length !== 1 ? "s" : ""} found
              {category.length > 0 && <span className="ml-2 text-emerald-600 font-medium">in {category.join(", ")}</span>}
            </p>
          </>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-8">

        {/* ── Sidebar Filter (Desktop) ─────────────────── */}
        <div className="hidden sm:block w-56 flex-shrink-0">
          <div className="sticky top-24">
            {/* Category Pills */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Categories</p>
              <div className="flex flex-col gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 text-left ${
                      category.includes(cat)
                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-100"
                        : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    <span className="text-base">{CATEGORY_ICONS[cat]}</span>
                    {cat}
                  </button>
                ))}
              </div>
              {category.length > 0 && (
                <button
                  onClick={() => setCategory([])}
                  className="mt-4 w-full text-xs text-red-400 hover:text-red-600 font-semibold transition-colors text-center"
                >
                  ✕ Clear filters
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Sort By</p>
              <div className="flex flex-col gap-2">
                {[
                  { label: "Relevant",      value: "relevant" },
                  { label: "🔥 Popular",    value: "popular" },
                  { label: "Price: Low → High", value: "low-high" },
                  { label: "Price: High → Low", value: "high-low" },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setSortType(opt.value)}
                    className={`px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                      sortType === opt.value
                        ? "bg-gray-800 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Content ─────────────────────────────── */}
        <div className="flex-1 min-w-0">

          {/* Mobile filter bar */}
          <div className="flex sm:hidden items-center gap-2 mb-6 overflow-x-auto pb-1">
            <button
              onClick={() => setShowMobileFilter(v => !v)}
              className="flex-shrink-0 flex items-center gap-1.5 bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M11 12h4" />
              </svg>
              Filter
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  category.includes(cat)
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "bg-white text-gray-600 border-gray-200"
                }`}
              >
                {CATEGORY_ICONS[cat]} {cat}
              </button>
            ))}
          </div>

          {/* Mobile Sort (collapsed) */}
          {showMobileFilter && (
            <div className="sm:hidden bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Sort By</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Relevant",         value: "relevant" },
                  { label: "🔥 Popular",       value: "popular" },
                  { label: "Price ↑",          value: "low-high" },
                  { label: "Price ↓",          value: "high-low" },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { setSortType(opt.value); setShowMobileFilter(false); }}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      sortType === opt.value
                        ? "bg-gray-800 text-white border-gray-800"
                        : "border-gray-200 text-gray-600"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active filter chips */}
          {category.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {category.map(c => (
                <span
                  key={c}
                  onClick={() => toggleCategory(c)}
                  className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full cursor-pointer hover:bg-emerald-200 transition-colors"
                >
                  {CATEGORY_ICONS[c]} {c}
                  <span className="text-emerald-500 hover:text-red-500">✕</span>
                </span>
              ))}
              <button
                onClick={() => setCategory([])}
                className="text-xs text-gray-400 hover:text-red-500 font-medium transition-colors"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Products grid */}
          {filterProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No products found</h3>
              <p className="text-gray-400 text-sm mb-6">Try adjusting or clearing your filters</p>
              <button
                onClick={() => setCategory([])}
                className="bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-emerald-600 transition"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filterProducts.map((item) => (
                <ProductItem
                  key={item._id}
                  id={item._id}
                  name={item.name}
                  image={item.image}
                  price={item.price}
                  bestseller={item.bestseller}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collection;

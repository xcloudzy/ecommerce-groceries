import React, { useContext, useRef, useState, useEffect, useCallback } from "react";
import Hero from "../components/Hero";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";

// ── Arrow button ──────────────────────────────────────────────────────────────
const ArrowBtn = ({ direction, onClick, visible }) => (
  <button
    onClick={onClick}
    className={`
      absolute top-1/2 -translate-y-6 z-20
      w-10 h-10 rounded-full
      bg-white border-2 border-emerald-400
      text-emerald-600 shadow-lg
      flex items-center justify-center
      hover:bg-emerald-500 hover:text-white hover:border-emerald-500
      transition-all duration-200
      ${direction === "left" ? "left-1" : "right-1"}
      ${visible ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}
    `}
    aria-label={direction === "left" ? "Scroll left" : "Scroll right"}
  >
    {direction === "left" ? (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
    ) : (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    )}
  </button>
);

// ── Scrollable product row ────────────────────────────────────────────────────
const ProductRow = ({ title, list, badge }) => {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // slight delay to let layout settle
    const timer = setTimeout(checkScroll, 100);
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll, list]);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -240 : 240, behavior: "smooth" });
  };

  if (!list.length) return null;

  return (
    <div className="my-10">
      {/* Section header */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 tracking-tight">{title}</h2>
          {badge && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-400 to-amber-400 text-white shadow-sm">
              {badge}
            </span>
          )}
        </div>
        <span className="text-emerald-600 font-semibold text-sm cursor-pointer hover:underline flex items-center gap-1">
          See All
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>

      {/* Scroll wrapper */}
      <div className="relative">
        {/* Left fade + arrow */}
        <div className={`absolute left-0 top-0 bottom-4 w-20 bg-gradient-to-r from-gray-50 to-transparent z-10 pointer-events-none transition-opacity duration-200 ${canScrollLeft ? 'opacity-100' : 'opacity-0'}`} />
        <ArrowBtn direction="left" onClick={() => scroll("left")} visible={canScrollLeft} />

        {/* Cards strip */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-4 sm:gap-5 pb-3 pl-2 pr-2 scroll-smooth snap-x"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {list.map((item) => (
            <div
              key={item._id}
              className="min-w-[170px] max-w-[170px] sm:min-w-[215px] sm:max-w-[215px] snap-start flex-shrink-0"
            >
              <ProductItem
                id={item._id}
                name={item.name}
                image={item.image}
                price={item.price}
                bestseller={item.bestseller}
              />
            </div>
          ))}
        </div>

        {/* Right fade + arrow */}
        <div className={`absolute right-0 top-0 bottom-4 w-20 bg-gradient-to-l from-gray-50 to-transparent z-10 pointer-events-none transition-opacity duration-200 ${canScrollRight ? 'opacity-100' : 'opacity-0'}`} />
        <ArrowBtn direction="right" onClick={() => scroll("right")} visible={canScrollRight} />
      </div>
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const Home = () => {
  const { products } = useContext(ShopContext);

  const categories = [
    { name: "Fruits",      img: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&h=200&fit=crop" },
    { name: "Vegetables",  img: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&h=200&fit=crop" },
    { name: "Dairy & Eggs",img: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop" },
    { name: "Bakery",      img: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop" },
    { name: "Beverages",   img: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=200&h=200&fit=crop" },
  ];

  const rows = [
    {
      title: "🔥 Most Loved",
      badge: "TOP PICKS",
      list: products.filter((p) => p.bestseller),
    },
    {
      title: "🥦 Fresh Fruits & Vegetables",
      list: products.filter((p) => p.category === "Fruits" || p.category === "Vegetables"),
    },
    {
      title: "🥛 Dairy & Breakfast",
      list: products.filter((p) => p.category === "Dairy & Eggs" || p.category === "Bakery"),
    },
    {
      title: "☕ Refreshments",
      list: products.filter((p) => p.category === "Beverages"),
    },
  ];

  return (
    <div className="bg-gray-50 pb-20 animate-fade-in-down">

      {/* Delivery Banner */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 px-4 rounded-xl my-4 flex items-center shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 rounded p-2.5 shadow-md">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <p className="font-extrabold text-lg leading-tight tracking-wide">Delivery in 10 minutes</p>
            <p className="text-sm font-medium text-emerald-100 mt-0.5">Fastest grocery delivery straight to your door</p>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="my-6"><Hero /></div>

      {/* Category circles */}
      <div className="my-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-5 tracking-tight text-gray-800 text-center">Shop by Category</h2>
        <div className="flex flex-wrap justify-center gap-6 sm:gap-8 pb-4">
          {categories.map((cat, i) => (
            <div key={i} className="flex flex-col items-center gap-3 cursor-pointer group">
              <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-md group-hover:shadow-xl group-hover:-translate-y-1 transition-all bg-emerald-50">
                <img src={cat.img} alt={cat.name} className="w-full h-full object-cover" />
              </div>
              <span className="text-sm sm:text-base font-semibold text-gray-700 text-center w-20 sm:w-28 group-hover:text-emerald-600 transition-colors">
                {cat.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Product rows */}
      {rows.map((row) => (
        <ProductRow key={row.title} title={row.title} list={row.list} badge={row.badge} />
      ))}

    </div>
  );
};

export default Home;

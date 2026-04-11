import React from 'react';

const OurPolicy = () => {
  return (
    <div className="flex flex-col sm:flex-row justify-around gap-8 text-center py-16 text-sm text-gray-700">
      <div>
        <div className="text-4xl mb-3">⚡</div>
        <p className="font-bold text-base">10-Minute Delivery</p>
        <p className="text-gray-400 mt-1 text-xs">Fresh groceries at your door in minutes</p>
      </div>
      <div>
        <div className="text-4xl mb-3">🥬</div>
        <p className="font-bold text-base">100% Fresh & Organic</p>
        <p className="text-gray-400 mt-1 text-xs">Sourced directly from trusted local farms</p>
      </div>
      <div>
        <div className="text-4xl mb-3">↩️</div>
        <p className="font-bold text-base">Easy 7-Day Returns</p>
        <p className="text-gray-400 mt-1 text-xs">Not satisfied? We'll make it right</p>
      </div>
      <div>
        <div className="text-4xl mb-3">🎧</div>
        <p className="font-bold text-base">24/7 Support</p>
        <p className="text-gray-400 mt-1 text-xs">We're always here to help you</p>
      </div>
    </div>
  );
};

export default OurPolicy;

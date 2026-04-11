import React from 'react';

export default function Navbar({ adminInfo, logout }) {
  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-white/[0.06] bg-[#0d0d14]/80 backdrop-blur-sm flex-shrink-0">
      {/* Left: date */}
      <p className="text-sm text-slate-500 font-medium">
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>

      {/* Right: user */}
      <div className="flex items-center gap-3">
        {adminInfo && (
          <>
            <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              adminInfo.role === 'superadmin'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {adminInfo.role === 'superadmin' ? 'Super Admin' : 'Admin'}
            </span>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {adminInfo.name?.[0]?.toUpperCase()}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-sm font-semibold text-white">{adminInfo.name}</p>
                <p className="text-[11px] text-slate-500">{adminInfo.email}</p>
              </div>
            </div>
          </>
        )}

        <button onClick={logout}
          className="flex items-center gap-1.5 text-slate-500 hover:text-red-400 text-xs font-semibold px-3 py-2 rounded-xl hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

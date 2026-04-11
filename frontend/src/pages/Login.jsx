import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useGoogleLogin } from "@react-oauth/google";

const Login = () => {
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot" | "reset"
  const { token, setToken, navigate, backendUrl, setCartItems, mergeGuestCart, cartItems } = useContext(ShopContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (token) navigate("/");
  }, [token]);

  const handleSuccess = (newToken) => {
    const localCart = cartItems && Object.keys(cartItems).length > 0 ? cartItems : null;
    setToken(newToken);
    localStorage.setItem("token", newToken);
    mergeGuestCart(newToken, localCart);
    toast.success("Welcome! 🎉");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'forgot') {
        const res = await axios.post(backendUrl + '/api/user/forgot-password', { email });
        if (res.data.success) {
          toast.success('Reset link sent! Check your email.');
          if (res.data.devToken) { setResetToken(res.data.devToken); setMode('reset'); }
        } else toast.error(res.data.message);
        setLoading(false); return;
      }
      if (mode === 'reset') {
        const res = await axios.post(backendUrl + '/api/user/reset-password', { token: resetToken, password: newPassword });
        if (res.data.success) { toast.success('Password reset! Please sign in.'); setMode('login'); }
        else toast.error(res.data.message);
        setLoading(false); return;
      }
      const endpoint = mode === "signup" ? "/api/user/register" : "/api/user/login";
      const payload = mode === "signup" ? { name, email, password } : { email, password };
      const res = await axios.post(backendUrl + endpoint, payload);
      if (res.data.success) {
        handleSuccess(res.data.token);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  // Google OAuth using Authorization Code flow (secure, server-side token exchange)
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Get user info from Google using the access token
        const userInfo = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const { email, name, sub } = userInfo.data;

        // Send to our backend to find/create user
        const res = await axios.post(backendUrl + "/api/user/google-login", {
          email,
          name,
          googleId: sub,
        });
        if (res.data.success) {
          handleSuccess(res.data.token);
        } else {
          toast.error(res.data.message);
        }
      } catch (err) {
        toast.error("Google sign-in failed. Please try again.");
      }
      setLoading(false);
    },
    onError: () => toast.error("Google sign-in was cancelled."),
  });

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          
          {/* Top gradient bar */}
          <div className="h-2 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600" />

          <div className="px-8 py-8">
            {/* Logo / Brand */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md">G</div>
              <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">FreshCart</span>
            </div>

            {/* Mode Toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
              <button
                onClick={() => setMode("login")}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${mode === "login" ? "bg-white shadow text-emerald-700" : "text-gray-500 hover:text-gray-700"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setMode("signup")}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${mode === "signup" ? "bg-white shadow text-emerald-700" : "text-gray-500 hover:text-gray-700"}`}
              >
                Create Account
              </button>
            </div>

            {/* Google Sign-In Button */}
            <button
              onClick={() => googleLogin()}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 border-2 border-gray-200 rounded-xl py-3 px-4 text-sm font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 mb-6 group disabled:opacity-50"
            >
              {/* Google SVG Icon */}
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs text-gray-400 font-medium">or continue with email</span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors" />
                </div>
              )}

              {mode === 'forgot' && (
                <div>
                  <p className="text-sm text-gray-600 mb-4">Enter your email and we'll send you a reset link.</p>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors" />
                </div>
              )}

              {mode === 'reset' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Reset Token</label>
                    <input value={resetToken} onChange={e => setResetToken(e.target.value)} placeholder="Paste token from email" required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors font-mono text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">New Password</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 8 characters" required minLength={8} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors" />
                  </div>
                </>
              )}

              {(mode === 'login' || mode === 'signup') && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Email</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Password</label>
                      {mode === 'login' && <button type="button" onClick={() => setMode('forgot')} className="text-xs text-emerald-600 hover:underline font-semibold">Forgot password?</button>}
                    </div>
                    <div className="relative">
                      <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "signup" ? "Min. 8 characters" : "Enter your password"} required minLength={mode === "signup" ? 8 : 1} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors pr-12" />
                      <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                        {showPass ? <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg> : <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-2">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : mode === "forgot" ? "Send Reset Link" : "Reset Password")}
              </button>

              {(mode === 'forgot' || mode === 'reset') && (
                <button type="button" onClick={() => setMode('login')} className="text-center text-sm text-emerald-600 hover:underline font-semibold">← Back to Sign In</button>
              )}
            </form>

            {/* Footer note */}
            <p className="text-center text-xs text-gray-400 mt-6">
              By continuing, you agree to FreshCart's{" "}
              <span className="text-emerald-600 cursor-pointer hover:underline">Terms of Service</span>{" "}
              and{" "}
              <span className="text-emerald-600 cursor-pointer hover:underline">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

import React, { useState } from 'react';
import {
  Building2,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { api } from '../services/api';

export default function LoginPage({ onLoginSuccess }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId.trim() || !password) {
      setError('Please enter both User ID and Password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.login(userId.trim(), password);
      if (res && res.success && res.token) {
        if (rememberMe) {
          localStorage.setItem('nyati_auth_token', res.token);
          sessionStorage.removeItem('nyati_auth_token');
        } else {
          sessionStorage.setItem('nyati_auth_token', res.token);
          localStorage.removeItem('nyati_auth_token');
        }
        onLoginSuccess(res.user, res.token);
      } else {
        setError('Invalid credentials. Please check your User ID and Password.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-[#051630] via-[#0B356D] to-[#041229] flex items-center justify-center p-4 sm:p-6">
      {/* Ambient Nyati Royal Blue Glows */}
      <div className="pointer-events-none absolute -top-36 -left-36 w-[28rem] h-[28rem] rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-36 w-[28rem] h-[28rem] rounded-full bg-sky-400/15 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.65) 1px, transparent 0)',
          backgroundSize: '28px 28px'
        }}
      />

      {/* Centered Clean Aesthetic Login Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-2xl shadow-[0_25px_70px_-15px_rgba(0,0,0,0.65)] border border-white/25 p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0B3B75] to-[#1D63B8] flex items-center justify-center text-white shadow-md shadow-blue-900/25">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight">Nyati Group</h1>
              <p className="text-[11px] font-medium text-[#0B3B75]">Control Center</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs text-slate-500">
            Sign in with your User ID and Password to open the Nyati Control Center.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* User ID */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">
              User ID
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                autoComplete="username"
                value={userId}
                onChange={(e) => {
                  setUserId(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter User ID"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B3B75] focus:ring-4 focus:ring-blue-600/15 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter Password"
                className="w-full pl-10 pr-11 py-3 rounded-xl bg-white border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B3B75] focus:ring-4 focus:ring-blue-600/15 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0B3B75] cursor-pointer"
              />
              <span className="text-xs text-slate-600 font-medium">Keep me signed in</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0B3B75] via-[#124B91] to-[#1B60B5] hover:from-[#082E5C] hover:to-[#154E96] text-white text-sm font-semibold shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  Leaf,
} from 'lucide-react';
import { adminLogin } from '../../lib/api';

const DEMO_EMAIL = 'siva@sivagandhamsetty.com';
const DEMO_PASSWORD = 'admin123';

export function AdminLoginView({ onLoginSuccess, onBackToViewer }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await adminLogin(email.trim(), password);
      onLoginSuccess?.(data);
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-[#11221B] bg-wellness-mesh relative flex flex-col">
      <div className="pointer-events-none absolute inset-0 bg-soft-dots opacity-60" />

      {/* Top Bar */}
      <header className="relative z-10 border-b border-[#0F5132]/10 bg-[#F7FAF7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F5132] to-[#10B981] text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-base font-bold tracking-tight text-[#11221B]">
                Siva Aarogya Mantra
              </p>
              <p className="text-[11px] font-semibold tracking-widest text-[#0F766E] uppercase">
                Siva Gandhamsetty • Admin Studio
              </p>
            </div>
          </div>

          <a
            href="/"
            onClick={(e) => {
              if (onBackToViewer) {
                e.preventDefault();
                onBackToViewer();
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#0F5132]/15 bg-white px-4 py-2 text-xs font-semibold text-[#11221B] shadow-sm transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Viewer Page
          </a>
        </div>
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-wellness rounded-3xl p-6 sm:p-8">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#0F5132] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              Creator Studio Access
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#11221B]">
              Admin Video Studio Sign In
            </h1>
            <p className="mt-1 text-sm text-[#52645D]">
              Upload videos with a free demo preview and paid main video into Knee Pain, Arm Pain,
              Gut Health, or new stacks.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[#42554E] uppercase"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8C85]" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="siva@sivagandhamsetty.com"
                  className="w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] py-2.5 pl-10 pr-4 text-sm text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[#42554E] uppercase"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8C85]" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] py-2.5 pl-10 pr-11 text-sm text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8C85] hover:text-[#11221B] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-1 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0D6E42] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                {submitting ? 'Signing in...' : 'Sign In to Studio'}
              </button>

              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-2.5 text-xs font-semibold text-[#92400E] transition hover:bg-[#FEF3C7] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                Fill Demo Admin Credentials
              </button>
            </div>
          </form>

          <div className="mt-5 rounded-xl border border-[#0F5132]/10 bg-[#F4F8F5] px-3.5 py-2.5 text-[11px] text-[#52645D]">
            <span className="font-semibold text-[#11221B]">Demo Admin:</span>{' '}
            <span className="font-mono-stat text-[#0F5132]">{DEMO_EMAIL}</span> /{' '}
            <span className="font-mono-stat text-[#0F5132]">{DEMO_PASSWORD}</span>
          </div>
        </div>
      </main>
    </div>
  );
}

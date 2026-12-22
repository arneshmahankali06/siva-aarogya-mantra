import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Leaf,
  Link2,
  Loader2,
  LogOut,
  Receipt,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  clearAdminToken,
  fetchAdminMe,
  fetchAdminOverview,
  getAdminToken,
} from '../lib/api';
import { formatINR } from '../lib/format';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { AdminStatsCards } from '../components/admin/AdminStatsCards';
import { UploadVideoStudio } from '../components/admin/UploadVideoStudio';
import { VideoLibraryList } from '../components/admin/VideoLibraryList';
import { AdminVideoPreviewModal } from '../components/admin/AdminVideoPreviewModal';

export default function AdminPage({ onNavigateViewer }) {
  const [authStatus, setAuthStatus] = useState('checking'); // 'checking' | 'unauthenticated' | 'authenticated'
  const [adminUser, setAdminUser] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [overviewError, setOverviewError] = useState('');
  const [previewState, setPreviewState] = useState({ video: null, mode: 'demo' });
  const [copiedKey, setCopiedKey] = useState('');

  const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const viewerShareUrl = `${originUrl}/`;
  const adminShareUrl = `${originUrl}/admin`;

  const handleCopyUrl = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleGoViewer = () => {
    if (typeof onNavigateViewer === 'function') {
      onNavigateViewer();
      return;
    }
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    setOverviewError('');
    try {
      const data = await fetchAdminOverview();
      setOverview(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearAdminToken();
        setAdminUser(null);
        setAuthStatus('unauthenticated');
      } else {
        setOverviewError(err.message || 'Unable to load creator analytics.');
      }
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      const token = getAdminToken();
      if (!token) {
        if (active) setAuthStatus('unauthenticated');
        return;
      }

      try {
        const res = await fetchAdminMe();
        if (!active) return;
        setAdminUser(res?.admin || null);
        setAuthStatus('authenticated');
        await loadOverview();
      } catch {
        clearAdminToken();
        if (!active) return;
        setAdminUser(null);
        setAuthStatus('unauthenticated');
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [loadOverview]);

  const handleLoginSuccess = async (loginData) => {
    setAdminUser(loginData?.admin || null);
    setAuthStatus('authenticated');
    await loadOverview();
  };

  const handleSignOut = () => {
    clearAdminToken();
    setAdminUser(null);
    setOverview(null);
    setAuthStatus('unauthenticated');
  };

  const existingCategories = useMemo(() => {
    const vids = overview?.videos || [];
    const unique = new Set();
    for (const v of vids) {
      const c = String(v.category || v.seriesTag || '').trim();
      if (c) unique.add(c);
    }
    return Array.from(unique);
  }, [overview?.videos]);

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-[#F7FAF7] text-[#11221B] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-[#0F5132]" />
        <p className="text-xs font-semibold tracking-widest text-[#52645D] uppercase">
          Verifying Admin Studio Session...
        </p>
      </div>
    );
  }

  if (authStatus !== 'authenticated') {
    return (
      <AdminLoginView
        onLoginSuccess={handleLoginSuccess}
        onBackToViewer={handleGoViewer}
      />
    );
  }

  const recentPurchases = Array.isArray(overview?.recentPurchases)
    ? overview.recentPurchases
    : [];

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-[#11221B] bg-wellness-mesh relative">
      <div className="pointer-events-none fixed inset-0 bg-soft-dots opacity-50" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#0F5132]/10 bg-[#F7FAF7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F5132] to-[#10B981] text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-bold tracking-tight text-[#11221B] sm:text-lg">
                  Siva Aarogya Mantra
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#0F5132] uppercase">
                  <ShieldCheck className="h-3 w-3 text-[#10B981]" />
                  Admin Studio
                </span>
              </div>
              <p className="text-[11px] text-[#52645D]">
                Siva Gandhamsetty • Upload Videos, Demo Clips &amp; Health Stacks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {adminUser?.email && (
              <span className="hidden md:inline-block rounded-full border border-[#0F5132]/15 bg-white px-3 py-1.5 font-mono-stat text-[11px] text-[#42554E]">
                {adminUser.email}
              </span>
            )}

            <button
              type="button"
              onClick={loadOverview}
              disabled={loadingOverview}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F5132]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#11221B] shadow-sm transition hover:border-[#10B981] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleGoViewer();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5132] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0D6E42]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Viewer Page
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Studio Content */}
      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:py-8">
        {overviewError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            {overviewError}
          </div>
        )}

        {/* Analytics Cards */}
        <AdminStatsCards overview={overview} stackCount={existingCategories.length} />

        {/* Shareable Mobile & Direct Page Links */}
        <section className="card-wellness rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#0F5132]">
                <Link2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-[#11221B] sm:text-base">
                  Shareable Page Links (Mobile &amp; Desktop)
                </h2>
                <p className="text-xs text-[#52645D]">
                  Copy and open either link directly on any phone or desktop browser.
                </p>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3 py-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                    Viewer Page
                  </span>
                  <span className="block truncate font-mono-stat text-xs text-[#11221B] max-w-[220px]">
                    {viewerShareUrl}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyUrl('viewer', viewerShareUrl)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0F5132] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#0D6E42] cursor-pointer"
                >
                  {copiedKey === 'viewer' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === 'viewer' ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F59E0B]/30 bg-[#FFFBEB] px-3 py-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#92400E]">
                    Admin Studio
                  </span>
                  <span className="block truncate font-mono-stat text-xs text-[#11221B] max-w-[220px]">
                    {adminShareUrl}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyUrl('admin', adminShareUrl)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#F59E0B] px-2.5 py-1.5 text-[11px] font-bold text-[#11221B] transition hover:bg-[#FBBF24] cursor-pointer"
                >
                  {copiedKey === 'admin' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === 'admin' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Upload Video Studio */}
        <UploadVideoStudio
          existingCategories={existingCategories}
          onUploadSuccess={loadOverview}
        />

        {/* Video Library & Stack Management */}
        <VideoLibraryList
          videos={overview?.videos || []}
          onPreview={(video, mode) => setPreviewState({ video, mode })}
          onMutated={loadOverview}
        />

        {/* Recent Purchases Ledger */}
        {recentPurchases.length > 0 && (
          <section className="card-wellness rounded-3xl p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#D97706]" />
                <h2 className="font-display text-lg font-bold text-[#11221B]">
                  Recent Viewer Unlocks
                </h2>
              </div>
              <span className="font-mono-stat text-xs text-[#52645D]">
                Latest {recentPurchases.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#0F5132]/10 text-[11px] uppercase tracking-wider text-[#52645D]">
                    <th className="pb-2.5 pr-4">Payer</th>
                    <th className="pb-2.5 pr-4">Video</th>
                    <th className="pb-2.5 pr-4">Method</th>
                    <th className="pb-2.5 pr-4">Amount</th>
                    <th className="pb-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0F5132]/10">
                  {recentPurchases.slice(0, 10).map((p) => {
                    const timestamp = p.purchasedAt || p.createdAt;
                    return (
                      <tr key={p.id} className="text-[#42554E]">
                        <td className="py-2.5 pr-4">
                          <p className="font-semibold text-[#11221B]">{p.payerName || 'Viewer'}</p>
                          {p.payerEmail && (
                            <p className="text-[11px] text-[#52645D]">{p.payerEmail}</p>
                          )}
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-[#11221B]">
                          {p.videoHeading || p.videoId}
                        </td>
                        <td className="py-2.5 pr-4 uppercase font-mono-stat text-[11px]">
                          {p.paymentMethod || 'UPI'}
                        </td>
                        <td className="py-2.5 pr-4 font-mono-stat font-bold text-[#B45309]">
                          {formatINR(p.amountPaid)}
                        </td>
                        <td className="py-2.5 font-mono-stat text-[11px] text-[#52645D]">
                          {timestamp ? new Date(timestamp).toLocaleString('en-IN') : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Preview Modal */}
      <AdminVideoPreviewModal
        video={previewState.video}
        initialMode={previewState.mode}
        onClose={() => setPreviewState({ video: null, mode: 'demo' })}
      />
    </div>
  );
}

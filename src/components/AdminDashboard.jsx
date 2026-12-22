import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Package,
  ShoppingBag,
  Tag,
  BarChart3,
  Settings,
  LogOut,
  Check,
  Database,
  AlertTriangle,
  Boxes,
} from 'lucide-react';
import { LotusEmblem } from './BrandMark';
import { formatINR, weightLabel } from '../lib/format';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const EMPTY_PRODUCT = {
  name: '',
  category_slug: 'milk-sweets',
  section_type: 'bestseller',
  price_per_kg: 600,
  description: '',
  image_url: '/images/kaju-katli.jpg',
  badge: '',
  stock_kg: 25,
  is_available: true,
};

export function AdminDashboard({ open, onClose, onDataUpdated }) {
  const [token, setToken] = useState(() => localStorage.getItem('sbs_admin_token') || '');
  const [adminUser, setAdminUser] = useState(null);
  const [loginForm, setLoginForm] = useState({
    email: 'admin@sribalajisweets.in',
    password: '',
  });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('reports');
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [toast, setToast] = useState('');

  // Product editor modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: '',
    title: '',
    discount_type: 'percent',
    discount_value: 10,
    min_order_amount: 1000,
    festival_tag: '',
  });

  // Editable settings form
  const [settingsForm, setSettingsForm] = useState({});

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const fetchDashboard = useCallback(
    async (authToken = token) => {
      if (!authToken) return;
      setLoading(true);
      try {
        const res = await fetch('/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          localStorage.removeItem('sbs_admin_token');
          setToken('');
          setAdminUser(null);
          return;
        }
        const data = await res.json();
        setDashboard(data);
        setSettingsForm(data.settings || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (open && token) {
      fetch('/api/admin/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => {
          setAdminUser(d.admin);
          fetchDashboard(token);
        })
        .catch(() => {
          localStorage.removeItem('sbs_admin_token');
          setToken('');
        });
    }
  }, [open, token, fetchDashboard]);

  if (!open) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      localStorage.setItem('sbs_admin_token', data.token);
      setToken(data.token);
      setAdminUser(data.admin);
      fetchDashboard(data.token);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sbs_admin_token');
    setToken('');
    setAdminUser(null);
    setDashboard(null);
  };

  const handleImageUpload = async (file) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setProductForm((prev) => ({ ...prev, image_url: data.url }));
      showToast('Product image uploaded');
    } catch (err) {
      showToast(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingProduct?.id);
    const url = isEdit ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...productForm,
        price_per_kg: Number(productForm.price_per_kg),
        stock_kg: Number(productForm.stock_kg),
      }),
    });
    if (res.ok) {
      setEditingProduct(null);
      setProductForm(EMPTY_PRODUCT);
      await fetchDashboard();
      onDataUpdated();
      showToast(isEdit ? 'Product updated' : 'New sweet added to catalog');
    }
  };

  const handleQuickProductPatch = async (id, patch, msg = 'Updated') => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchDashboard();
      onDataUpdated();
      showToast(msg);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the catalog?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await fetchDashboard();
      onDataUpdated();
      showToast(`Deleted ${name}`);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast(`Order marked ${status}`);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(couponForm),
    });
    if (res.ok) {
      setCouponForm({
        code: '',
        title: '',
        discount_type: 'percent',
        discount_value: 10,
        min_order_amount: 1000,
        festival_tag: '',
      });
      await fetchDashboard();
      onDataUpdated();
      showToast('Festival coupon created');
    }
  };

  const handleToggleCoupon = async (coupon) => {
    await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !coupon.active }),
    });
    await fetchDashboard();
    onDataUpdated();
  };

  const handleDeleteCoupon = async (id) => {
    await fetch(`/api/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchDashboard();
    onDataUpdated();
    showToast('Coupon removed');
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      await fetchDashboard();
      onDataUpdated();
      showToast('Store content & settings published live');
    }
  };

  return (
    <div className="fixed inset-0 z-[95] bg-[#FFFDF5] flex flex-col overflow-hidden">
      {/* Top Admin Header */}
      <header className="px-4 sm:px-8 h-18 bg-white border-b border-[#D4AF37]/35 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <LotusEmblem className="w-8 h-8" />
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2A2116]">
              Sri Balaji Sweets — Admin Studio
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-[#6E5B42]">
              <Database className="w-3 h-3 text-[#C5A253]" />
              <span>
                Storage:{' '}
                {dashboard?.storageMode === 'mysql'
                  ? 'MySQL Connected'
                  : 'Persistent Local Store (MySQL Schema Ready)'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {toast && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F9F5EA] border border-[#D4AF37] text-xs font-semibold text-[#B58D35]">
              <Check className="w-3.5 h-3.5" />
              {toast}
            </span>
          )}
          {adminUser && (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-full border border-[#D4AF37]/40 text-xs font-semibold text-[#6E5B42] hover:bg-[#F9F5EA] flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </button>
        </div>
      </header>

      {/* Login Gate */}
      {!token || !adminUser ? (
        <div className="flex-1 flex items-center justify-center p-4 heritage-pattern">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md bg-white p-8 rounded-3xl border border-[#D4AF37]/40 luxury-card-shadow space-y-5"
          >
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/45 flex items-center justify-center">
                <LotusEmblem className="w-9 h-9" />
              </div>
              <h3 className="font-serif text-3xl font-semibold text-[#2A2116]">
                Administrator Sign In
              </h3>
              <p className="mt-1 text-xs text-[#6E5B42]">
                Manage sweet prices, inventory, orders, offers &amp; store details
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F9F5EA] border border-[#D4AF37]/30 text-[11px] text-[#6E5B42]">
              Default local setup credentials: <strong>admin@sribalajisweets.in</strong> /{' '}
              <strong>BalajiRoyal@2026</strong>
            </div>

            {loginError && <p className="text-xs text-[#8C3B2B] font-medium">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              {loggingIn ? 'Authenticating...' : 'Enter Admin Studio'}
            </button>
          </form>
        </div>
      ) : (
        /* Authenticated Workspace */
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Sidebar Navigation */}
          <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#D4AF37]/25 p-3 lg:p-5 flex lg:flex-col gap-1.5 overflow-x-auto shrink-0">
            {[
              { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
              { id: 'products', label: 'Sweets & Pricing', icon: Package },
              { id: 'inventory', label: 'Inventory Stock', icon: Boxes },
              { id: 'orders', label: 'Customer Orders', icon: ShoppingBag },
              { id: 'offers', label: 'Festival Offers', icon: Tag },
              { id: 'settings', label: 'Editable Content', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-gold-gradient text-white shadow-sm'
                      : 'text-[#6E5B42] hover:bg-[#F9F5EA] hover:text-[#2A2116]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            {loading && !dashboard ? (
              <p className="text-sm text-[#6E5B42]">Loading store analytics...</p>
            ) : (
              dashboard && (
                <div className="max-w-6xl mx-auto space-y-6">
                  {/* 1. SALES REPORTS */}
                  {tab === 'reports' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-5 rounded-2xl bg-white border border-[#D4AF37]/30 luxury-card-shadow">
                          <p className="text-xs uppercase tracking-wider text-[#6E5B42]">
                            Total Revenue
                          </p>
                          <p className="mt-2 font-serif text-3xl font-semibold text-[#2A2116]">
                            {formatINR(dashboard.analytics.totalRevenue)}
                          </p>
                        </div>
                        <div className="p-5 rounded-2xl bg-white border border-[#D4AF37]/30 luxury-card-shadow">
                          <p className="text-xs uppercase tracking-wider text-[#6E5B42]">
                            Total Orders
                          </p>
                          <p className="mt-2 font-serif text-3xl font-semibold text-[#2A2116]">
                            {dashboard.analytics.totalOrders}
                          </p>
                        </div>
                        <div className="p-5 rounded-2xl bg-white border border-[#D4AF37]/30 luxury-card-shadow">
                          <p className="text-xs uppercase tracking-wider text-[#6E5B42]">
                            Active / Pending
                          </p>
                          <p className="mt-2 font-serif text-3xl font-semibold text-[#B58D35]">
                            {dashboard.analytics.pendingOrders}
                          </p>
                        </div>
                        <div className="p-5 rounded-2xl bg-white border border-[#D4AF37]/30 luxury-card-shadow">
                          <p className="text-xs uppercase tracking-wider text-[#6E5B42]">
                            Avg. Order Value
                          </p>
                          <p className="mt-2 font-serif text-3xl font-semibold text-[#2A2116]">
                            {formatINR(dashboard.analytics.averageOrderValue)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="p-6 rounded-2xl bg-white border border-[#D4AF37]/30">
                          <h3 className="font-serif text-2xl font-semibold text-[#2A2116] mb-4">
                            Top-Selling Sweets
                          </h3>
                          {dashboard.analytics.topProducts.length === 0 ? (
                            <p className="text-sm text-[#6E5B42]">
                              No orders placed yet. Sales rankings will appear automatically as
                              orders arrive.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {dashboard.analytics.topProducts.map((tp) => (
                                <div key={tp.name} className="space-y-1">
                                  <div className="flex justify-between text-sm">
                                    <span className="font-medium text-[#2A2116]">{tp.name}</span>
                                    <span className="font-semibold text-[#B58D35]">
                                      {formatINR(tp.revenue)} ({(tp.grams / 1000).toFixed(2)} kg)
                                    </span>
                                  </div>
                                  <div className="h-2 rounded-full bg-[#F9F5EA] overflow-hidden">
                                    <div
                                      className="h-full bg-gold-gradient"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          Math.round(
                                            (tp.revenue /
                                              (dashboard.analytics.topProducts[0]?.revenue || 1)) *
                                              100
                                          )
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="p-6 rounded-2xl bg-white border border-[#D4AF37]/30 space-y-4">
                          <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                            Catalog &amp; Inquiries Summary
                          </h3>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="p-4 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/25">
                              <p className="text-xs text-[#6E5B42]">Active Products</p>
                              <p className="font-serif text-2xl font-semibold text-[#2A2116]">
                                {dashboard.products.filter((p) => p.is_available).length}
                              </p>
                            </div>
                            <div className="p-4 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/25">
                              <p className="text-xs text-[#6E5B42]">Low Stock (&le;10kg)</p>
                              <p className="font-serif text-2xl font-semibold text-[#B58D35]">
                                {dashboard.analytics.lowStockCount}
                              </p>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs uppercase tracking-wider text-[#6E5B42] mb-2">
                              Recent Customer Inquiries ({dashboard.inquiries.length})
                            </p>
                            {dashboard.inquiries.slice(0, 3).map((inq) => (
                              <div
                                key={inq.id}
                                className="p-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/20 mb-2 text-xs"
                              >
                                <p className="font-semibold text-[#2A2116]">
                                  {inq.name} • {inq.phone}
                                </p>
                                <p className="text-[#6E5B42] mt-0.5 line-clamp-2">{inq.message}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* 2. PRODUCTS & PRICING */}
                  {tab === 'products' && (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="font-serif text-3xl font-semibold text-[#2A2116]">
                            Sweets Catalog &amp; Pricing
                          </h3>
                          <p className="text-xs text-[#6E5B42]">
                            Edit any price per kg, upload images, or add new varieties
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct({});
                            setProductForm(EMPTY_PRODUCT);
                          }}
                          className="px-5 py-2.5 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Add New Sweet
                        </button>
                      </div>

                      <div className="bg-white rounded-2xl border border-[#D4AF37]/30 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-[#F9F5EA] border-b border-[#D4AF37]/25 text-xs uppercase tracking-wider text-[#6E5B42]">
                            <tr>
                              <th className="py-3.5 px-4">Sweet</th>
                              <th className="py-3.5 px-4">Section</th>
                              <th className="py-3.5 px-4">Price / kg (₹)</th>
                              <th className="py-3.5 px-4">Badge</th>
                              <th className="py-3.5 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D4AF37]/15">
                            {dashboard.products.map((prod) => (
                              <tr key={prod.id} className="hover:bg-[#FFFDF5]">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={prod.image_url}
                                      alt={prod.name}
                                      className="w-11 h-11 rounded-lg object-cover bg-[#F9F5EA]"
                                    />
                                    <div>
                                      <p className="font-semibold text-[#2A2116]">{prod.name}</p>
                                      <p className="text-xs text-[#6E5B42]">{prod.category_slug}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 capitalize text-xs text-[#6E5B42]">
                                  {prod.section_type}
                                </td>
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    defaultValue={prod.price_per_kg}
                                    onBlur={(e) => {
                                      const val = Number(e.target.value);
                                      if (val > 0 && val !== prod.price_per_kg) {
                                        handleQuickProductPatch(
                                          prod.id,
                                          { price_per_kg: val },
                                          `Updated ${prod.name} to ₹${val}/kg`
                                        );
                                      }
                                    }}
                                    className="w-24 px-2.5 py-1.5 rounded-lg bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm font-semibold"
                                  />
                                </td>
                                <td className="py-3 px-4 text-xs text-[#B58D35]">
                                  {prod.badge || '—'}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingProduct(prod);
                                        setProductForm({
                                          name: prod.name,
                                          category_slug: prod.category_slug,
                                          section_type: prod.section_type,
                                          price_per_kg: prod.price_per_kg,
                                          description: prod.description,
                                          image_url: prod.image_url,
                                          badge: prod.badge || '',
                                          stock_kg: prod.stock_kg,
                                          is_available: prod.is_available,
                                        });
                                      }}
                                      className="p-2 rounded-lg bg-[#F9F5EA] text-[#B58D35] hover:bg-[#D4AF37] hover:text-white cursor-pointer"
                                      title="Edit sweet"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                      className="p-2 rounded-lg bg-[#FFFDF5] border border-[#D4AF37]/25 text-[#8C3B2B] hover:bg-[#8C3B2B] hover:text-white cursor-pointer"
                                      title="Delete sweet"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* 3. INVENTORY MANAGEMENT */}
                  {tab === 'inventory' && (
                    <div className="space-y-4">
                      <h3 className="font-serif text-3xl font-semibold text-[#2A2116]">
                        Inventory Management
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {dashboard.products.map((prod) => {
                          const low = Number(prod.stock_kg) <= 10;
                          return (
                            <div
                              key={prod.id}
                              className="p-4 rounded-2xl bg-white border border-[#D4AF37]/30 flex flex-col justify-between gap-3"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={prod.image_url}
                                    alt={prod.name}
                                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-serif text-lg font-semibold truncate">
                                      {prod.name}
                                    </p>
                                    <p className="text-xs text-[#6E5B42] flex items-center gap-1">
                                      {low && <AlertTriangle className="w-3.5 h-3.5 text-[#C5A253]" />}
                                      Stock: <strong>{prod.stock_kg} kg</strong>
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickProductPatch(
                                      prod.id,
                                      { is_available: !prod.is_available },
                                      `${prod.name} marked ${!prod.is_available ? 'Available' : 'Unavailable'}`
                                    )
                                  }
                                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                    prod.is_available
                                      ? 'bg-[#F9F5EA] border-[#D4AF37] text-[#B58D35]'
                                      : 'bg-gray-100 border-gray-300 text-gray-500'
                                  }`}
                                >
                                  {prod.is_available ? 'In Stock' : 'Hidden'}
                                </button>
                              </div>
                              <div className="flex items-center gap-2 pt-2 border-t border-[#D4AF37]/15">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickProductPatch(prod.id, {
                                      stock_kg: Math.max(0, Number(prod.stock_kg) - 5),
                                    })
                                  }
                                  className="flex-1 py-1.5 rounded-lg bg-[#FFFDF5] border border-[#D4AF37]/30 text-xs font-semibold cursor-pointer"
                                >
                                  -5 kg
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickProductPatch(prod.id, {
                                      stock_kg: Number(prod.stock_kg) + 10,
                                    })
                                  }
                                  className="flex-1 py-1.5 rounded-lg bg-[#F9F5EA] border border-[#D4AF37]/45 text-xs font-semibold text-[#B58D35] cursor-pointer"
                                >
                                  +10 kg Restock
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 4. CUSTOMER ORDERS */}
                  {tab === 'orders' && (
                    <div className="space-y-4">
                      <h3 className="font-serif text-3xl font-semibold text-[#2A2116]">
                        Customer Orders ({dashboard.orders.length})
                      </h3>
                      {dashboard.orders.length === 0 ? (
                        <div className="p-10 rounded-2xl bg-white border border-[#D4AF37]/30 text-center text-sm text-[#6E5B42]">
                          No customer orders received yet. Orders placed via checkout will appear
                          here in real time.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {dashboard.orders.map((ord) => (
                            <div
                              key={ord.id}
                              className="p-5 rounded-2xl bg-white border border-[#D4AF37]/30 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/15 pb-3">
                                <div>
                                  <span className="font-serif text-xl font-semibold text-[#2A2116]">
                                    {ord.order_number}
                                  </span>
                                  <p className="text-xs text-[#6E5B42]">
                                    {ord.customer_name} • {ord.customer_phone} •{' '}
                                    {ord.delivery_address}, {ord.pincode}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-base font-bold text-[#2A2116]">
                                    {formatINR(ord.total_amount)}
                                  </span>
                                  <select
                                    value={ord.status}
                                    onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                                    className="px-3 py-1.5 rounded-full bg-[#F9F5EA] border border-[#D4AF37] text-xs font-semibold text-[#2A2116]"
                                  >
                                    {ORDER_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2 text-xs text-[#6E5B42]">
                                {ord.items?.map((it, idx) => (
                                  <span
                                    key={idx}
                                    className="px-3 py-1 rounded-full bg-[#FFFDF5] border border-[#D4AF37]/25"
                                  >
                                    {it.product_name} ({weightLabel(it.weight_grams)}) × {it.quantity}
                                  </span>
                                ))}
                                <span className="px-3 py-1 rounded-full bg-[#F9F5EA] text-[#B58D35] font-medium">
                                  {ord.payment_method} • {ord.payment_status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 5. FESTIVAL OFFERS & COUPONS */}
                  {tab === 'offers' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <form
                        onSubmit={handleCreateCoupon}
                        className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#D4AF37]/30 space-y-4 h-fit"
                      >
                        <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                          Create Festival Coupon
                        </h3>
                        <input
                          type="text"
                          required
                          placeholder="Coupon Code (e.g. DIWALI20)"
                          value={couponForm.code}
                          onChange={(e) =>
                            setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm uppercase"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Offer Title"
                          value={couponForm.title}
                          onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={couponForm.discount_type}
                            onChange={(e) =>
                              setCouponForm({ ...couponForm, discount_type: e.target.value })
                            }
                            className="px-3 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
                          >
                            <option value="percent">Percent (%)</option>
                            <option value="flat">Flat (₹)</option>
                          </select>
                          <input
                            type="number"
                            required
                            placeholder="Value"
                            value={couponForm.discount_value}
                            onChange={(e) =>
                              setCouponForm({
                                ...couponForm,
                                discount_value: Number(e.target.value),
                              })
                            }
                            className="px-3 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
                          />
                        </div>
                        <input
                          type="number"
                          placeholder="Minimum Order (₹)"
                          value={couponForm.min_order_amount}
                          onChange={(e) =>
                            setCouponForm({
                              ...couponForm,
                              min_order_amount: Number(e.target.value),
                            })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
                        />
                        <button
                          type="submit"
                          className="w-full py-3 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                        >
                          Publish Offer
                        </button>
                      </form>

                      <div className="lg:col-span-7 space-y-3">
                        <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                          Active &amp; Past Offers
                        </h3>
                        {dashboard.coupons.map((cp) => (
                          <div
                            key={cp.id}
                            className="p-4 rounded-2xl bg-white border border-[#D4AF37]/30 flex items-center justify-between gap-4"
                          >
                            <div>
                              <p className="font-bold text-[#2A2116]">
                                {cp.code}{' '}
                                <span className="text-xs font-normal text-[#B58D35]">
                                  ({cp.discount_type === 'flat' ? `₹${cp.discount_value}` : `${cp.discount_value}%`} off, min ₹{cp.min_order_amount})
                                </span>
                              </p>
                              <p className="text-xs text-[#6E5B42]">{cp.title}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleCoupon(cp)}
                                className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                                  cp.active
                                    ? 'bg-[#F9F5EA] border-[#D4AF37] text-[#B58D35]'
                                    : 'bg-gray-100 border-gray-300 text-gray-500'
                                }`}
                              >
                                {cp.active ? 'Active' : 'Paused'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCoupon(cp.id)}
                                className="p-2 text-[#8C3B2B] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 6. EDITABLE STORE CONTENT & SETTINGS */}
                  {tab === 'settings' && (
                    <form
                      onSubmit={handleSaveSettings}
                      className="p-6 sm:p-8 rounded-2xl bg-white border border-[#D4AF37]/30 space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-3xl font-semibold text-[#2A2116]">
                            Editable Storefront Content
                          </h3>
                          <p className="text-xs text-[#6E5B42]">
                            Update shop address, phone, WhatsApp, hero headline, About Us text, and
                            delivery charges live.
                          </p>
                        </div>
                        <button
                          type="submit"
                          className="px-6 py-2.5 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                        >
                          Publish Changes
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {[
                          ['shopAddress', 'Shop Address (Hyderabad)'],
                          ['phoneNumber', 'Shop Phone Number'],
                          ['whatsappNumber', 'WhatsApp Ordering Number (with country code)'],
                          ['businessHours', 'Business Hours'],
                          ['mapQuery', 'Google Maps Search Query'],
                          ['upiId', 'Shop UPI ID for Payments'],
                          ['deliveryFee', 'Standard Delivery Fee (₹)'],
                          ['freeDeliveryThreshold', 'Free Delivery Minimum Order (₹)'],
                          ['festivalOfferBanner', 'Top Festive Ticker Banner'],
                          ['heroHeading', 'Hero Main Heading'],
                        ].map(([key, label]) => (
                          <div key={key}>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1">
                              {label}
                            </label>
                            <input
                              type="text"
                              value={settingsForm[key] || ''}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, [key]: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                            />
                          </div>
                        ))}
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1">
                            Hero Description
                          </label>
                          <textarea
                            rows={2}
                            value={settingsForm.heroDescription || ''}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, heroDescription: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1">
                            About Us Description
                          </label>
                          <textarea
                            rows={3}
                            value={settingsForm.aboutDescription || ''}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, aboutDescription: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                          />
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )
            )}
          </main>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-[100] bg-[#2A2116]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white border border-[#D4AF37]/45 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                {editingProduct.id ? `Edit ${editingProduct.name}` : 'Add New Sweet'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-8 h-8 rounded-full bg-[#F9F5EA] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Sweet Name *
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Price per kg (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={productForm.price_per_kg}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price_per_kg: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Stock (kg)
                </label>
                <input
                  type="number"
                  value={productForm.stock_kg}
                  onChange={(e) => setProductForm({ ...productForm, stock_kg: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Category
                </label>
                <select
                  value={productForm.category_slug}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category_slug: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                >
                  {(dashboard?.categories || []).map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Storefront Section
                </label>
                <select
                  value={productForm.section_type}
                  onChange={(e) =>
                    setProductForm({ ...productForm, section_type: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                >
                  <option value="bestseller">Bestselling Sweets</option>
                  <option value="telugu">Traditional Telugu Specials</option>
                  <option value="gift">Festival Gift Box</option>
                  <option value="regular">General Menu</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Badge (optional, e.g. Bestseller, Popular)
                </label>
                <input
                  type="text"
                  value={productForm.badge}
                  onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Product Image (Upload or URL)
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={productForm.image_url}
                    alt="Preview"
                    className="w-14 h-14 rounded-xl object-cover border border-[#D4AF37]/30 shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/50 text-xs font-semibold text-[#B58D35] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload Image File'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(e.target.files?.[0])}
                      />
                    </label>
                    <input
                      type="text"
                      value={productForm.image_url}
                      onChange={(e) =>
                        setProductForm({ ...productForm, image_url: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#FFFDF5] border border-[#D4AF37]/30 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#6E5B42] mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({ ...productForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="flex-1 py-2.5 rounded-full border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-wider text-[#6E5B42] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Save Sweet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Edit3,
  Film,
  IndianRupee,
  Lock,
  PlayCircle,
  Search,
  ShoppingBag,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { deleteVideo, updateVideo } from '../../lib/api';
import { formatINR } from '../../lib/format';

export function VideoLibraryList({ videos = [], onPreview, onMutated }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'paid' | 'free'
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    heading: '',
    category: '',
    description: '',
    isPaid: false,
    price: '',
  });
  const [savingId, setSavingId] = useState(null);
  const [editError, setEditError] = useState('');

  // Inline delete confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const stackNames = useMemo(() => {
    const set = new Set();
    for (const v of videos) {
      const cat = String(v.category || v.seriesTag || 'Wellness').trim();
      if (cat) set.add(cat);
    }
    return Array.from(set);
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      if (filter === 'paid' && !v.isPaid) return false;
      if (filter === 'free' && v.isPaid) return false;
      const cat = String(v.category || v.seriesTag || 'Wellness').trim();
      if (categoryFilter !== 'all' && cat.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        String(v.heading || '').toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        String(v.description || '').toLowerCase().includes(q)
      );
    });
  }, [videos, search, filter, categoryFilter]);

  const startEditing = (video) => {
    setEditingId(video.id);
    setConfirmDeleteId(null);
    setEditError('');
    setEditDraft({
      heading: video.heading || '',
      category: video.category || video.seriesTag || 'Knee Pain',
      description: video.description || '',
      isPaid: Boolean(video.isPaid),
      price: video.isPaid ? String(video.price || 299) : '299',
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditError('');
  };

  const handleSaveEdit = async (videoId) => {
    setEditError('');
    if (!editDraft.heading.trim()) {
      setEditError('Heading cannot be empty.');
      return;
    }

    const numericPrice = editDraft.isPaid ? Number(editDraft.price) : 0;
    if (editDraft.isPaid && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setEditError('Paid videos require a valid positive price in ₹ INR.');
      return;
    }

    const resolvedCat = editDraft.category.trim() || 'Knee Pain';
    setSavingId(videoId);
    try {
      await updateVideo(videoId, {
        heading: editDraft.heading.trim(),
        category: resolvedCat,
        seriesTag: resolvedCat,
        description: editDraft.description.trim(),
        isPaid: editDraft.isPaid,
        price: numericPrice,
      });
      setEditingId(null);
      await onMutated?.();
    } catch (err) {
      setEditError(err.message || 'Failed to update video.');
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmDelete = async (videoId) => {
    setDeletingId(videoId);
    try {
      await deleteVideo(videoId);
      setConfirmDeleteId(null);
      await onMutated?.();
    } catch (err) {
      setEditError(err.message || 'Failed to delete video.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="card-wellness rounded-3xl p-5 sm:p-7">
      <div className="mb-5 flex flex-col gap-4 border-b border-[#0F5132]/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-[#11221B]">
            Video Library &amp; Stack Manager
          </h2>
          <p className="mt-1 text-xs text-[#52645D]">
            Preview Free Demo or Paid Main videos, edit stack categories &amp; ₹ pricing, or remove
            videos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Stack filter dropdown */}
          <select
            aria-label="Filter by health stack"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3 py-1.5 text-xs font-semibold text-[#11221B] focus:border-[#10B981] focus:outline-none"
          >
            <option value="all">All Stacks ({stackNames.length})</option>
            {stackNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          {/* Filter Pills */}
          <div className="inline-flex rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] p-1">
            {[
              { id: 'all', label: `All (${videos.length})` },
              { id: 'paid', label: 'Paid' },
              { id: 'free', label: 'Free' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#0F5132] text-white'
                    : 'text-[#52645D] hover:text-[#11221B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A8C85]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos..."
              className="w-44 rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] py-1.5 pl-8 pr-3 text-xs text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:bg-white focus:outline-none sm:w-52"
            />
          </div>
        </div>
      </div>

      {filteredVideos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#0F5132]/20 bg-[#F4F8F5] px-6 py-12 text-center">
          <Film className="mx-auto h-8 w-8 text-[#7A8C85]" />
          <p className="mt-3 text-sm font-semibold text-[#11221B]">
            No videos match your filter
          </p>
          <p className="mt-1 text-xs text-[#52645D]">
            Upload a new video above or clear your filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredVideos.map((video) => {
            const isEditing = editingId === video.id;
            const isConfirmingDelete = confirmDeleteId === video.id;
            const stackLabel = video.category || video.seriesTag || 'Knee Pain';

            return (
              <article
                key={video.id}
                className="rounded-2xl border border-[#0F5132]/10 bg-[#F7FAF7] p-4 transition hover:border-[#10B981]/40 hover:bg-white"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  {/* Left: Thumbnail + Details */}
                  <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row">
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[#0F5132]/10 bg-[#E7EFE9] sm:w-44">
                      {video.thumbnailUrl ? (
                        <img
                          src={video.thumbnailUrl}
                          alt={video.heading}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#52645D]">
                          <Film className="h-6 w-6" />
                          <span className="text-[10px] font-medium uppercase tracking-wider">
                            Video Episode
                          </span>
                        </div>
                      )}
                      {video.durationLabel && (
                        <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-mono-stat text-[10px] font-semibold text-white">
                          {video.durationLabel}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Badges row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#0F5132]/20 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5132]">
                          {stackLabel}
                        </span>

                        {video.isPaid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] border border-[#F59E0B]/30 px-2.5 py-0.5 font-mono-stat text-[11px] font-bold text-[#92400E]">
                            <Lock className="h-3 w-3 text-[#D97706]" />
                            Paid • {formatINR(video.price)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            <Unlock className="h-3 w-3" />
                            Free
                          </span>
                        )}

                        {video.hasDemo ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                            <PlayCircle className="h-3 w-3" />
                            Demo attached
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            <AlertCircle className="h-3 w-3" />
                            Demo missing
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#0F5132]/10 px-2.5 py-0.5 font-mono-stat text-[11px] font-medium text-[#42554E]">
                          <ShoppingBag className="h-3 w-3 text-[#7A8C85]" />
                          {Number(video.purchaseCount || 0)} unlocks
                        </span>

                        {Number(video.revenue || 0) > 0 && (
                          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono-stat text-[11px] font-semibold text-emerald-800">
                            {formatINR(video.revenue)} rev
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-base font-bold text-[#11221B] sm:text-lg">
                        {video.heading}
                      </h3>
                      {video.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#52645D]">
                          {video.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!video.hasDemo}
                      onClick={() => onPreview?.(video, 'demo')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-[#F0F9FF] px-3 py-2 text-xs font-semibold text-[#0369A1] transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Preview Demo
                    </button>

                    <button
                      type="button"
                      disabled={!video.hasMain}
                      onClick={() => onPreview?.(video, 'full')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F5132]/15 bg-white px-3 py-2 text-xs font-semibold text-[#11221B] transition hover:border-[#10B981] hover:text-[#0F5132] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <Film className="h-3.5 w-3.5" />
                      Preview Main
                    </button>

                    <button
                      type="button"
                      onClick={() => (isEditing ? cancelEditing() : startEditing(video))}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                        isEditing
                          ? 'border-[#10B981] bg-[#ECFDF5] text-[#0F5132]'
                          : 'border-[#0F5132]/15 bg-white text-[#42554E] hover:border-[#0F5132]/35 hover:text-[#11221B]'
                      }`}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {isEditing ? 'Close Edit' : 'Edit'}
                    </button>

                    {!isConfirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(video.id);
                          if (isEditing) cancelEditing();
                        }}
                        aria-label={`Delete ${video.heading}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 p-1">
                        <button
                          type="button"
                          disabled={deletingId === video.id}
                          onClick={() => handleConfirmDelete(video.id)}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                        >
                          {deletingId === video.id ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2 py-1 text-xs font-semibold text-[#42554E] hover:text-[#11221B] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Edit Drawer */}
                {isEditing && (
                  <div className="mt-4 rounded-2xl border border-[#10B981]/30 bg-white p-4">
                    {editError && (
                      <div className="mb-3 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        {editError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      <div className="md:col-span-5">
                        <label className="mb-1 block text-[11px] font-semibold text-[#42554E] uppercase">
                          Video Title
                        </label>
                        <input
                          type="text"
                          value={editDraft.heading}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, heading: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#0F5132]/15 bg-[#F7FAF7] px-3 py-2 text-xs text-[#11221B] focus:border-[#10B981] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="mb-1 block text-[11px] font-semibold text-[#42554E] uppercase">
                          Health Stack
                        </label>
                        <input
                          type="text"
                          value={editDraft.category}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, category: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#0F5132]/15 bg-[#F7FAF7] px-3 py-2 text-xs text-[#11221B] focus:border-[#10B981] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label className="mb-1 block text-[11px] font-semibold text-[#42554E] uppercase">
                          Free / Paid &amp; Price (₹)
                        </label>
                        <div className="flex items-center gap-2">
                          <div className="inline-flex rounded-lg border border-[#0F5132]/15 bg-[#F7FAF7] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft((prev) => ({ ...prev, isPaid: false }))
                              }
                              className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                !editDraft.isPaid
                                  ? 'bg-[#10B981] text-white'
                                  : 'text-[#52645D] hover:text-[#11221B]'
                              }`}
                            >
                              Free
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft((prev) => ({
                                  ...prev,
                                  isPaid: true,
                                  price: prev.price && Number(prev.price) > 0 ? prev.price : '299',
                                }))
                              }
                              className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                editDraft.isPaid
                                  ? 'bg-[#F59E0B] text-[#11221B]'
                                  : 'text-[#52645D] hover:text-[#11221B]'
                              }`}
                            >
                              Paid
                            </button>
                          </div>

                          {editDraft.isPaid && (
                            <div className="relative flex-1">
                              <IndianRupee className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#D97706]" />
                              <input
                                type="number"
                                min="1"
                                step="1"
                                aria-label="Edit price in INR"
                                value={editDraft.price}
                                onChange={(e) =>
                                  setEditDraft((prev) => ({ ...prev, price: e.target.value }))
                                }
                                className="w-full rounded-lg border border-[#F59E0B]/50 bg-[#FFFBEB] py-1.5 pl-7 pr-2 font-mono-stat text-xs font-bold text-[#92400E] focus:border-[#D97706] focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="md:col-span-12">
                        <label className="mb-1 block text-[11px] font-semibold text-[#42554E] uppercase">
                          Description
                        </label>
                        <input
                          type="text"
                          value={editDraft.description}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, description: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#0F5132]/15 bg-[#F7FAF7] px-3 py-2 text-xs text-[#11221B] focus:border-[#10B981] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#0F5132]/15 px-3 py-1.5 text-xs font-semibold text-[#52645D] hover:text-[#11221B] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingId === video.id}
                        onClick={() => handleSaveEdit(video.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#0D6E42] disabled:opacity-60 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {savingId === video.id ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

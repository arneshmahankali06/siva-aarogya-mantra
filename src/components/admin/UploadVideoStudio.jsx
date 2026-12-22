import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Film,
  Image as ImageIcon,
  IndianRupee,
  Layers,
  Lock,
  PlayCircle,
  Sparkles,
  Trash2,
  Unlock,
  UploadCloud,
} from 'lucide-react';
import { uploadVideoWithProgress } from '../../lib/api';

const DEFAULT_STACKS = [
  'Knee Pain',
  'Arm Pain',
  'Gut Health',
  'Weight Loss & Daily Routine',
];

const QUICK_PRICES = [199, 249, 299, 499];

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatSecondsToLabel(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const rounded = Math.round(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function UploadVideoStudio({ existingCategories = [], onUploadSuccess }) {
  const [heading, setHeading] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Knee Pain');
  const [durationLabel, setDurationLabel] = useState('');
  const [isPaid, setIsPaid] = useState(true);
  const [price, setPrice] = useState('299');

  const [demoFile, setDemoFile] = useState(null);
  const [demoPreviewUrl, setDemoPreviewUrl] = useState('');
  const [mainFile, setMainFile] = useState(null);
  const [mainPreviewUrl, setMainPreviewUrl] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState('');

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, loaded: 0, total: 0 });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const demoInputRef = useRef(null);
  const mainInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const stackSuggestions = useMemo(() => {
    const merged = [...DEFAULT_STACKS];
    for (const item of existingCategories) {
      const clean = String(item || '').trim();
      if (clean && !merged.some((m) => m.toLowerCase() === clean.toLowerCase())) {
        merged.push(clean);
      }
    }
    return merged;
  }, [existingCategories]);

  useEffect(() => {
    return () => {
      if (demoPreviewUrl) URL.revokeObjectURL(demoPreviewUrl);
    };
  }, [demoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (mainPreviewUrl) URL.revokeObjectURL(mainPreviewUrl);
    };
  }, [mainPreviewUrl]);

  useEffect(() => {
    return () => {
      if (thumbnailPreviewUrl) URL.revokeObjectURL(thumbnailPreviewUrl);
    };
  }, [thumbnailPreviewUrl]);

  const handleSelectDemo = (file) => {
    if (demoPreviewUrl) URL.revokeObjectURL(demoPreviewUrl);
    if (!file) {
      setDemoFile(null);
      setDemoPreviewUrl('');
      if (demoInputRef.current) demoInputRef.current.value = '';
      return;
    }
    setDemoFile(file);
    setDemoPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const handleSelectMain = (file) => {
    if (mainPreviewUrl) URL.revokeObjectURL(mainPreviewUrl);
    if (!file) {
      setMainFile(null);
      setMainPreviewUrl('');
      if (mainInputRef.current) mainInputRef.current.value = '';
      return;
    }
    setMainFile(file);
    setMainPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const handleSelectThumbnail = (file) => {
    if (thumbnailPreviewUrl) URL.revokeObjectURL(thumbnailPreviewUrl);
    if (!file) {
      setThumbnailFile(null);
      setThumbnailPreviewUrl('');
      if (thumbInputRef.current) thumbInputRef.current.value = '';
      return;
    }
    setThumbnailFile(file);
    setThumbnailPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const resetForm = () => {
    setHeading('');
    setDescription('');
    setDurationLabel('');
    setIsPaid(true);
    setPrice('299');
    handleSelectDemo(null);
    handleSelectMain(null);
    handleSelectThumbnail(null);
    setProgress({ percent: 0, loaded: 0, total: 0 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!heading.trim()) {
      setError('Video Title is required.');
      return;
    }
    if (!category.trim()) {
      setError('Please choose or type a Health Stack / Category.');
      return;
    }
    if (!demoFile) {
      setError('Please select a Free Demo Video clip so viewers can preview freely.');
      return;
    }
    if (!mainFile) {
      setError('Please select a Main Full Video file to upload.');
      return;
    }

    const numericPrice = isPaid ? Number(price) : 0;
    if (isPaid && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setError('Please enter a valid positive Price in INR (₹) for the Main Video.');
      return;
    }

    const resolvedCategory = category.trim();
    const formData = new FormData();
    formData.append('heading', heading.trim());
    formData.append('description', description.trim());
    formData.append('category', resolvedCategory);
    formData.append('seriesTag', resolvedCategory);
    if (durationLabel.trim()) {
      formData.append('durationLabel', durationLabel.trim());
    }
    formData.append('isPaid', isPaid ? 'true' : 'false');
    formData.append('price', String(isPaid ? numericPrice : 0));
    formData.append('demoVideo', demoFile);
    formData.append('mainVideo', mainFile);
    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }

    setUploading(true);
    setProgress({
      percent: 0,
      loaded: 0,
      total: mainFile.size + (demoFile?.size || 0),
    });

    try {
      const result = await uploadVideoWithProgress(formData, (percent, loaded, total) => {
        setProgress({ percent, loaded, total });
      });
      const createdHeading = result?.video?.heading || heading.trim();
      setSuccessMsg(
        `"${createdHeading}" uploaded to the "${resolvedCategory}" stack with Free Demo + Main Video!`
      );
      resetForm();
      onUploadSuccess?.(result?.video);
    } catch (err) {
      setError(err.message || 'Upload failed. Please verify the video files and try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="card-wellness rounded-3xl p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#0F5132]/10 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#0F5132] uppercase">
            <UploadCloud className="h-3.5 w-3.5 text-[#10B981]" />
            Upload Video Studio
          </div>
          <h2 className="mt-2.5 font-display text-xl font-bold text-[#11221B] sm:text-2xl">
            Upload Video to Siva Aarogya Mantra
          </h2>
          <p className="mt-1 text-xs text-[#52645D] sm:text-sm">
            Pick or create a stack (Knee Pain, Arm Pain, Gut Health, etc.), attach the{' '}
            <strong className="text-[#0369A1]">Free Demo Video</strong> and{' '}
            <strong className="text-[#0F5132]">Paid Main Video</strong>, and publish.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {error}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Stack, Metadata & Pricing */}
          <div className="space-y-4 lg:col-span-6">
            <div>
              <label
                htmlFor="upload-heading"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[#42554E] uppercase"
              >
                Video Title <span className="text-[#10B981]">*</span>
              </label>
              <input
                id="upload-heading"
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="e.g., Knee Pain Relief: 10-Min Morning Joint Mobility"
                className="w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="upload-description"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[#42554E] uppercase"
              >
                Description
              </label>
              <textarea
                id="upload-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what viewers learn in this video, routine steps, or diet tips..."
                className="w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#10B981]"
              />
            </div>

            {/* Category Stack Selection + Custom Stack */}
            <div className="rounded-2xl border border-[#0F5132]/10 bg-[#F4F8F5] p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="upload-category"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#42554E] uppercase"
                  >
                    <Layers className="h-3.5 w-3.5 text-[#0F766E]" />
                    Health Stack / List <span className="text-[#10B981]">*</span>
                  </label>
                  <input
                    id="upload-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Type existing or new stack name..."
                    className="w-full rounded-xl border border-[#0F5132]/15 bg-white px-3.5 py-2 text-sm font-medium text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="upload-duration"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-[#42554E] uppercase"
                  >
                    Duration
                  </label>
                  <input
                    id="upload-duration"
                    type="text"
                    value={durationLabel}
                    onChange={(e) => setDurationLabel(e.target.value)}
                    placeholder="Auto (mm:ss)"
                    className="w-full rounded-xl border border-[#0F5132]/15 bg-white px-3.5 py-2 font-mono-stat text-sm text-[#11221B] placeholder:text-[#7A8C85] focus:border-[#10B981] focus:outline-none focus:ring-1 focus:ring-[#10B981]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#52645D] mr-1">
                  Quick stacks (or type a new one above):
                </span>
                {stackSuggestions.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setCategory(tag)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      category.trim().toLowerCase() === tag.toLowerCase()
                        ? 'bg-[#0F5132] text-white shadow-sm'
                        : 'bg-white text-[#42554E] border border-[#0F5132]/15 hover:border-[#10B981] hover:text-[#0F5132]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Monetization Toggle & Price */}
            <div className="rounded-2xl border border-[#0F5132]/10 bg-[#F4F8F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#11221B] uppercase">
                    Main Video Access
                  </p>
                  <p className="text-[11px] text-[#52645D]">
                    Demo is always free. Set price for watching the full main video.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Free or Paid toggle"
                  className="inline-flex rounded-xl border border-[#0F5132]/15 bg-white p-1"
                >
                  <button
                    type="button"
                    onClick={() => setIsPaid(false)}
                    aria-pressed={!isPaid}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      !isPaid
                        ? 'bg-[#10B981] text-white'
                        : 'text-[#52645D] hover:text-[#11221B]'
                    }`}
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    Free
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPaid(true)}
                    aria-pressed={isPaid}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      isPaid
                        ? 'bg-[#F59E0B] text-[#11221B]'
                        : 'text-[#52645D] hover:text-[#11221B]'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Paid
                  </button>
                </div>
              </div>

              {!isPaid ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  Price set to <strong className="font-mono-stat">₹0</strong> — both demo and main
                  video will be freely accessible.
                </div>
              ) : (
                <div className="mt-4 space-y-2.5 border-t border-[#0F5132]/10 pt-3.5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <label
                      htmlFor="upload-price"
                      className="text-xs font-semibold text-[#11221B]"
                    >
                      Main Video Unlock Price (₹ INR) <span className="text-[#D97706]">*</span>
                    </label>
                    <div className="relative w-full sm:w-44">
                      <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#D97706]" />
                      <input
                        id="upload-price"
                        type="number"
                        min="1"
                        step="1"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="299"
                        className="w-full rounded-xl border border-[#F59E0B]/50 bg-white py-2 pl-8 pr-3 font-mono-stat text-sm font-bold text-[#92400E] focus:border-[#D97706] focus:outline-none"
                        required={isPaid}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#52645D]">Quick set:</span>
                    {QUICK_PRICES.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPrice(String(preset))}
                        className={`rounded-lg px-2.5 py-1 font-mono-stat text-[11px] font-semibold transition cursor-pointer ${
                          Number(price) === preset
                            ? 'bg-[#F59E0B] text-[#11221B]'
                            : 'bg-white border border-[#0F5132]/10 text-[#42554E] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        ₹{preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Optional Thumbnail Picker */}
            <div className="rounded-2xl border border-[#0F5132]/10 bg-[#F4F8F5] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="h-4 w-4 text-[#52645D]" />
                  <div>
                    <p className="text-xs font-semibold text-[#11221B]">
                      Thumbnail Image <span className="text-[#52645D] font-normal">(Optional)</span>
                    </p>
                    <p className="text-[11px] text-[#52645D]">JPG, PNG, or WEBP cover frame</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {thumbnailFile && (
                    <button
                      type="button"
                      onClick={() => handleSelectThumbnail(null)}
                      className="rounded-lg border border-[#0F5132]/15 bg-white p-1.5 text-[#52645D] hover:text-rose-600 cursor-pointer"
                      aria-label="Remove thumbnail"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <label className="cursor-pointer rounded-lg border border-[#0F5132]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#11221B] transition hover:border-[#10B981] hover:text-[#0F5132]">
                    {thumbnailFile ? 'Replace' : 'Choose Image'}
                    <input
                      ref={thumbInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSelectThumbnail(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              {thumbnailPreviewUrl && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#0F5132]/10 bg-white p-2">
                  <img
                    src={thumbnailPreviewUrl}
                    alt="Thumbnail preview"
                    className="h-14 w-24 rounded-lg object-cover"
                  />
                  <div className="min-w-0 text-xs">
                    <p className="truncate font-medium text-[#11221B]">{thumbnailFile?.name}</p>
                    <p className="text-[11px] text-[#52645D]">{formatBytes(thumbnailFile?.size)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Free Demo Video & Main Full Video Pickers + Previews */}
          <div className="space-y-4 lg:col-span-6">
            {/* Free Demo Video Picker (Required) */}
            <div className="rounded-2xl border border-sky-200 bg-[#F0F9FF]/70 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                  <div>
                    <p className="text-xs font-semibold text-[#11221B]">
                      Free Demo Video{' '}
                      <span className="ml-1 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-[#0369A1]">
                        * Required (Free Access)
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#42554E]">
                      Short preview clip anyone can watch freely before paying for the main video.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {demoFile && (
                    <button
                      type="button"
                      onClick={() => handleSelectDemo(null)}
                      aria-label="Remove demo video"
                      className="rounded-lg border border-sky-200 bg-white p-1.5 text-[#52645D] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <label className="cursor-pointer rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0369A1]">
                    {demoFile ? 'Change Demo' : 'Select Demo Video'}
                    <input
                      ref={demoInputRef}
                      data-testid="demo-video-input"
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleSelectDemo(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              {demoFile ? (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#42554E]">
                    <span className="truncate font-medium text-[#11221B]">{demoFile.name}</span>
                    <span className="font-mono-stat shrink-0 ml-2">{formatBytes(demoFile.size)}</span>
                  </div>
                  <video
                    src={demoPreviewUrl}
                    controls
                    playsInline
                    className="max-h-44 w-full rounded-xl border border-sky-200 bg-black object-contain"
                  />
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-sky-300 bg-white/80 px-3 py-4 text-center text-[11px] text-[#0369A1]">
                  Upload the free demo clip (MP4 / WebM / MOV) that every visitor can watch freely.
                </div>
              )}
            </div>

            {/* Main Full Video Picker (Required) */}
            <div className="rounded-2xl border border-[#10B981]/35 bg-[#ECFDF5]/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Film className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
                  <div>
                    <p className="text-xs font-semibold text-[#11221B]">
                      Main Full Video{' '}
                      <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#0F5132]">
                        * Required (Paywalled)
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#42554E]">
                      Complete video unlocked only after viewers pay (unless marked Free).
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {mainFile && (
                    <button
                      type="button"
                      onClick={() => handleSelectMain(null)}
                      aria-label="Remove main video"
                      className="rounded-lg border border-emerald-200 bg-white p-1.5 text-[#52645D] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <label className="cursor-pointer rounded-lg bg-[#0F5132] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0D6E42]">
                    {mainFile ? 'Change Main Video' : 'Select Main Video'}
                    <input
                      ref={mainInputRef}
                      data-testid="main-video-input"
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleSelectMain(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              {mainFile ? (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#42554E]">
                    <span className="truncate font-medium text-[#11221B]">{mainFile.name}</span>
                    <span className="font-mono-stat shrink-0 ml-2">{formatBytes(mainFile.size)}</span>
                  </div>
                  <video
                    src={mainPreviewUrl}
                    controls
                    playsInline
                    onLoadedMetadata={(e) => {
                      if (!durationLabel.trim()) {
                        const detected = formatSecondsToLabel(e.currentTarget.duration);
                        if (detected) setDurationLabel(detected);
                      }
                    }}
                    className="max-h-48 w-full rounded-xl border border-emerald-200 bg-black object-contain"
                  />
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-[#10B981]/40 bg-white/80 px-3 py-5 text-center text-[11px] text-[#0F5132]">
                  Select an MP4 / WebM / MOV file for the full main video.
                </div>
              )}
            </div>

            {/* Upload Progress Indicator */}
            {uploading && (
              <div
                role="progressbar"
                aria-valuenow={progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="rounded-xl border border-[#10B981]/35 bg-[#ECFDF5] p-4"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#0F5132]">Uploading demo &amp; main videos...</span>
                  <span className="font-mono-stat text-[#11221B]">{progress.percent}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#0F5132]/15">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-150"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono-stat text-[11px] text-[#52645D]">
                  {formatBytes(progress.loaded)} / {formatBytes(progress.total)}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#10B981] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" />
              {uploading
                ? `Uploading (${progress.percent}%)...`
                : isPaid
                ? `Publish to "${category || 'Stack'}" (₹${Number(price || 0)})`
                : `Publish Free Video to "${category || 'Stack'}"`}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

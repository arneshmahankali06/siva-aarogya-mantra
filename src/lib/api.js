const VIEWER_ID_KEY = 'siva_wl_viewer_id';
const ADMIN_TOKEN_KEY = 'siva_wl_admin_token';

function generateViewerId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `viewer_${crypto.randomUUID()}`;
  }
  return `viewer_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getViewerId() {
  try {
    let id = localStorage.getItem(VIEWER_ID_KEY);
    if (!id) {
      id = generateViewerId();
      localStorage.setItem(VIEWER_ID_KEY, id);
    }
    return id;
  } catch {
    return 'viewer_session_guest';
  }
}

export function getAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAdminToken() {
  setAdminToken('');
}

async function requestJson(url, options = {}) {
  const headers = new Headers(options.headers || {});
  if (!headers.has('x-viewer-id')) {
    headers.set('x-viewer-id', getViewerId());
  }
  const token = getAdminToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export async function fetchCreator() {
  const data = await requestJson('/api/creator');
  return data?.creator || data;
}

export async function fetchVideos(viewerId = getViewerId()) {
  const data = await requestJson(`/api/videos?viewerId=${encodeURIComponent(viewerId)}`, {
    headers: { 'x-viewer-id': viewerId },
  });
  return Array.isArray(data?.videos) ? data.videos : [];
}

export async function fetchVideoById(videoId, viewerId = getViewerId()) {
  const data = await requestJson(
    `/api/videos/${encodeURIComponent(videoId)}?viewerId=${encodeURIComponent(viewerId)}`,
    { headers: { 'x-viewer-id': viewerId } }
  );
  return data?.video || data;
}

export async function purchaseVideo(
  videoId,
  { viewerId = getViewerId(), payerName, payerEmail, paymentMethod } = {}
) {
  return requestJson(`/api/videos/${encodeURIComponent(videoId)}/purchase`, {
    method: 'POST',
    headers: { 'x-viewer-id': viewerId },
    body: JSON.stringify({
      viewerId,
      payerName,
      payerEmail,
      paymentMethod,
    }),
  });
}

export async function fetchPurchases(viewerId = getViewerId()) {
  return requestJson(`/api/viewer/purchases?viewerId=${encodeURIComponent(viewerId)}`, {
    headers: { 'x-viewer-id': viewerId },
  });
}

export async function adminLogin(email, password) {
  const data = await requestJson('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data?.token) {
    setAdminToken(data.token);
  }
  return data;
}

export async function fetchAdminMe() {
  return requestJson('/api/admin/me');
}

export async function fetchAdminOverview() {
  return requestJson('/api/admin/overview');
}

export function uploadVideoWithProgress(formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/videos');

    const token = getAdminToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    xhr.setRequestHeader('x-viewer-id', getViewerId());

    xhr.upload.onprogress = (event) => {
      if (typeof onProgress === 'function' && event.lengthComputable && event.total > 0) {
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(percent, event.loaded, event.total);
      }
    };

    xhr.onload = () => {
      let data = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        data = { message: xhr.responseText };
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        const err = new Error(data?.error || data?.message || `Upload failed (${xhr.status})`);
        err.status = xhr.status;
        err.data = data;
        reject(err);
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading video'));
    };

    xhr.onabort = () => {
      reject(new Error('Upload cancelled'));
    };

    xhr.send(formData);
  });
}

export async function updateVideo(videoId, payload) {
  return requestJson(`/api/admin/videos/${encodeURIComponent(videoId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteVideo(videoId) {
  return requestJson(`/api/admin/videos/${encodeURIComponent(videoId)}`, {
    method: 'DELETE',
  });
}

export function getStreamUrl(videoId, type = 'demo', options = {}) {
  const { viewerId = getViewerId(), includeAdminToken = false } = options;
  const params = new URLSearchParams({
    type: type === 'full' ? 'full' : 'demo',
    viewerId,
  });
  if (includeAdminToken) {
    const token = getAdminToken();
    if (token) {
      params.set('token', token);
    }
  }
  return `/api/videos/${encodeURIComponent(videoId)}/stream?${params.toString()}`;
}

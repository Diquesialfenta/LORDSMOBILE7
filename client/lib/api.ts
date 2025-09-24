export async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string,string> = {
    ...(opts.headers as Record<string,string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const bases = [
    '', // relative /api
    '/.netlify/functions', // Netlify functions fallback
    typeof window !== 'undefined' ? window.location.origin : '' // absolute origin
  ].filter(Boolean);

  let lastError: any = null;
  for (const base of bases) {
    const url = `${base}/api${path}`.replace(/\/\/+/, '/');
    try {
      const res = await fetch(url, { credentials: 'same-origin', ...opts, headers });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw body;
      return body;
    } catch (err) {
      lastError = err;
      // try next
    }
  }

  throw lastError || new Error('Network error');
}

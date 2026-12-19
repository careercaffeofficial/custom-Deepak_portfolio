export async function fetchPortfolio(includeDrafts = false) {
  const url = includeDrafts ? '/api/portfolio?includeDrafts=1' : '/api/portfolio';
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to load portfolio data');
  return res.json();
}

export async function savePortfolio(payload) {
  const res = await fetch('/api/portfolio', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save changes');
  return data;
}

export async function resetPortfolioToDemo() {
  const res = await fetch('/api/portfolio/reset', {
    method: 'POST',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to reset');
  return data;
}

export async function importPortfolioJson(jsonObj) {
  const res = await fetch('/api/portfolio/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(jsonObj),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to import JSON');
  return data;
}

export async function fetchAuthStatus() {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (!res.ok) return { authenticated: false, isDefaultPassword: false };
  return res.json();
}

export async function loginAdmin(password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function logoutAdmin() {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
}

export async function changeAdminPassword(currentPassword, newPassword) {
  const res = await fetch('/api/auth/password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Password update failed');
  return data;
}

export async function uploadMediaFile(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'include',
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data;
}

export async function listMediaFiles() {
  const res = await fetch('/api/media', { credentials: 'include' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to list media');
  return data.files || [];
}

export async function deleteMediaFile(filename) {
  const res = await fetch(`/api/media/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete media');
  return data;
}

export async function fetchStorageStatus() {
  const res = await fetch('/api/storage', { credentials: 'include' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load storage status');
  return data;
}

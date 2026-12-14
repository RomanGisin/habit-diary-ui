const STORAGE_KEY = 'habit_diary_server_url';

export function normalizeServerUrl(url) {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return trimmed;
}

export function getSavedServerUrl() {
  return localStorage.getItem(STORAGE_KEY) || '';
}

export function saveServerUrl(url) {
  const normalized = normalizeServerUrl(url);
  if (normalized) {
    localStorage.setItem(STORAGE_KEY, normalized);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
  return normalized;
}

async function request(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    let message = `Ошибка сервера (${response.status})`;
    try {
      const data = await response.json();
      if (data.detail) message = data.detail;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export function fetchHabits(baseUrl) {
  return request(baseUrl, '/habits');
}

export function createHabit(baseUrl, name, description = '') {
  return request(baseUrl, '/habits', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export function completeHabit(baseUrl, id) {
  return request(baseUrl, `/habits/${id}/complete`, { method: 'POST' });
}

export function deleteHabit(baseUrl, id) {
  return request(baseUrl, `/habits/${id}`, { method: 'DELETE' });
}

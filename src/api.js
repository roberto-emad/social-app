const base = 'https://route-posts.routemisr.com';

export const idOf = item => item?._id ?? item?.id;
export const pathId = value => encodeURIComponent(value);
const key = 'social-app-session';

export function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

export function saveSession(session) {
  if (session) sessionStorage.setItem(key, JSON.stringify(session));
  else sessionStorage.removeItem(key);
}

export async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = new Headers({ Accept: 'application/json' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (body && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(base + path, { method, headers, body, signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('networkError');
  }
  const result = await response.json().catch(() => null);
  if (response.status === 401 && token && readSession()?.token === token) {
    window.dispatchEvent(new Event('social-app-session-expired'));
  }
  if (!response.ok || result?.success === false) {
    const details = Array.isArray(result?.errors) ? result.errors.map(item =>
      typeof item === 'string' ? item : item.message
    ).filter(Boolean).join(' · ') : '';
    throw new Error(details || result?.message || 'requestError');
  }
  return result ?? {};
}



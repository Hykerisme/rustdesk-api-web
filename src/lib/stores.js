import { writable } from 'svelte/store';

const TOKEN_KEY = 'rustdesk_admin_token';

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export const authToken = writable(readStoredToken());

authToken.subscribe((value) => {
  try {
    if (value) {
      localStorage.setItem(TOKEN_KEY, value);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Storage can be unavailable in private browsing; keep the in-memory token.
  }
});

export const currentUser = writable(null);

export const toasts = writable([]);
let toastId = 0;

export function notify(message, type = 'success') {
  const id = ++toastId;
  toasts.update((items) => [...items, { id, message, type }]);
  setTimeout(() => {
    toasts.update((items) => items.filter((item) => item.id !== id));
  }, 4000);
}

export function dismissToast(id) {
  toasts.update((items) => items.filter((item) => item.id !== id));
}

export function logoutLocal() {
  authToken.set('');
  currentUser.set(null);
}

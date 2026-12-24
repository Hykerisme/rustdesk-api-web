import { get } from 'svelte/store';
import { authToken, logoutLocal } from './stores.js';

export class ApiError extends Error {
  constructor(message, code = -1, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function buildQuery(query) {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === '' || value === null || value === undefined) continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

export async function request(path, options = {}) {
  const { method = 'GET', body, query, auth = true } = options;
  const headers = {};

  if (auth) {
    const token = get(authToken);
    if (token) headers['api-token'] = token;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`/api/admin${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError('无法连接服务器，请检查网络或 API 服务状态');
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (response.status === 401 || payload?.code === 403) {
    logoutLocal();
    throw new ApiError(payload?.message || '登录已失效，请重新登录', 403, response.status);
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || payload?.error || `请求失败 (${response.status})`,
      payload?.code ?? response.status,
      response.status
    );
  }

  if (payload && typeof payload.code === 'number') {
    if (payload.code !== 0) {
      throw new ApiError(payload.message || '操作失败', payload.code, response.status);
    }
    return payload.data;
  }

  if (payload?.error) {
    throw new ApiError(payload.error, -1, response.status);
  }

  return payload;
}

export function loadLoginOptions() {
  return request('/login-options', { auth: false });
}

export function fetchCaptcha() {
  return request('/captcha', { auth: false });
}

export function login(username, password, extra = {}) {
  return request('/login', {
    method: 'POST',
    auth: false,
    body: {
      username,
      password,
      platform: extra.platform || '',
      captcha: extra.captcha || '',
      captcha_id: extra.captcha_id || ''
    }
  });
}

export function fetchCurrentUser() {
  return request('/user/current');
}

export async function logout() {
  try {
    await request('/logout', { method: 'POST' });
  } catch {
    // Local logout should still succeed when the server token is already invalid.
  }
  logoutLocal();
}

export function listUsers(params) {
  return request('/user/list', { query: params });
}

export function createUser(data) {
  return request('/user/create', { method: 'POST', body: data });
}

export function updateUser(data) {
  return request('/user/update', { method: 'POST', body: data });
}

export function deleteUser(id) {
  return request('/user/delete', { method: 'POST', body: { id } });
}

export function resetUserPassword(id, password) {
  return request('/user/changePwd', { method: 'POST', body: { id, password } });
}

export function changeCurrentPassword(oldPassword, newPassword) {
  return request('/user/changeCurPwd', {
    method: 'POST',
    body: { old_password: oldPassword, new_password: newPassword }
  });
}

export function listGroups() {
  return request('/group/list', { query: { page: 1, page_size: 9999 } });
}

export function listPeers(params) {
  return request('/peer/list', { query: params });
}

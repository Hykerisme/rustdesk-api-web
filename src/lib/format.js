export function formatTime(value) {
  if (!value) return '-';
  let date = new Date(value);
  if (Number.isNaN(date.getTime()) && typeof value === 'string') {
    date = new Date(value.replace(' ', 'T'));
  }
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('zh-CN', { hour12: false });
}

export function timeAgo(unixSeconds) {
  if (!unixSeconds) return '-';
  const seconds = Math.floor(Date.now() / 1000 - Number(unixSeconds));
  if (seconds < 0) return '刚刚';
  if (seconds < 60) return `${seconds} 秒前`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟前`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} 小时前`;
  if (seconds < 86400 * 30) return `${Math.floor(seconds / 86400)} 天前`;
  return formatTime(Number(unixSeconds) * 1000);
}

export function isOnline(unixSeconds) {
  if (!unixSeconds) return false;
  return Date.now() / 1000 - Number(unixSeconds) < 60;
}

export function initial(value) {
  const text = String(value || '').trim();
  return text ? text.slice(0, 1).toUpperCase() : '?';
}

export function normalizeUsername(value) {
  return String(value || '').replace(/\s+/g, '').toLowerCase();
}

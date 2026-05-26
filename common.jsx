import React, { useState, useEffect, useCallback } from 'react';

/* ── Config ─────────────────────────────────────────────── */
function readStoredValue(key) {
  try {
    return typeof window !== 'undefined' && window.localStorage
      ? window.localStorage.getItem(key)
      : null;
  } catch {
    return null;
  }
}

export const API_BASE =
  (typeof window !== 'undefined' ? window.BETWEENNETWORK_API_BASE : undefined) ||
  readStoredValue('betweennetwork_api_base') ||
  (typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.hostname}:3000` : 'http://localhost:3000');

export const STORAGE_KEYS = {
  token: 'betweennetwork_admin_token',
  admin: 'betweennetwork_admin_profile'
};

/* ── Utilities ──────────────────────────────────────────── */
export function safeParse(value) {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function escapeText(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

export function formatDate(value) {
  if (!value) return '—';
  try {
    const d = new Date(value);
    if (isNaN(d.getTime())) return escapeText(value);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return escapeText(value);
  }
}

export function toneFromStatus(status) {
  const normalized = String(status || '').toUpperCase();
  if (normalized.includes('ACTIVE') || normalized.includes('APPROVED') || normalized.includes('COMPLETED') || normalized.includes('ENABLED') || normalized.includes('RECORDED') || normalized.includes('LIVE')) return 'success';
  if (normalized.includes('REJECT') || normalized.includes('REVOK') || normalized.includes('FAILED') || normalized.includes('DISABLED')) return 'danger';
  if (normalized.includes('REVIEW') || normalized.includes('PENDING') || normalized.includes('SUSPEND') || normalized.includes('APPLIED') || normalized.includes('INVESTIGATING') || normalized.includes('QUEUE')) return 'warning';
  return 'neutral';
}

/* ── SVG Icons ──────────────────────────────────────────── */
const iconPaths = {
  home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  building: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  users: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',
  coin: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  exchange: 'M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4',
  shield: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  chart: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  cog: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  server: 'M5 12H3l9-9 9 9h-2M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7',
  document: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  search: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
  wallet: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  back: 'M11 17l-5-5m0 0l5-5m-5 5h12',
  refresh: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  eye: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
  inbox: 'M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4',
  flag: 'M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9',
  check: 'M5 13l4 4L19 7',
  x: 'M6 18L18 6M6 6l12 12',
  plus: 'M12 4v16m8-8H4',
};

export function Icon({ name, size = 18, className = '' }) {
  const path = iconPaths[name];
  if (!path) return null;
  return (
    <svg
      className={`nav-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {path.split(' M').map((d, i) => (
        <path key={i} d={i === 0 ? d : `M${d}`} />
      ))}
    </svg>
  );
}

/* ── Status Badge ───────────────────────────────────────── */
export function StatusBadge({ status }) {
  return (
    <span className={`badge ${toneFromStatus(status)}`}>
      {String(status || '—').toUpperCase()}
    </span>
  );
}

/* ── Detail Row ─────────────────────────────────────────── */
export function DetailRow({ label, value, status }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{status ? <StatusBadge status={value} /> : escapeText(value)}</dd>
    </div>
  );
}

/* ── Animated Counter ───────────────────────────────────── */
export function AnimatedCounter({ value, duration = 600 }) {
  const [display, setDisplay] = useState(0);
  const target = Number(value) || 0;

  useEffect(() => {
    if (target === 0) {
      setDisplay(0);
      return;
    }

    let start = 0;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(target * eased);
      setDisplay(start);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);

  return <span className="kpi-value">{display.toLocaleString()}</span>;
}

/* ── Toast Notification System ──────────────────────────── */
let toastId = 0;
const toastListeners = new Set();

export function showToast(message, tone = 'neutral') {
  const id = ++toastId;
  toastListeners.forEach((fn) => fn({ id, message, tone }));
  return id;
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (toast) => {
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => {
        setToasts((prev) => prev.map((t) => (t.id === toast.id ? { ...t, exit: true } : t)));
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toast.id));
        }, 300);
      }, 3500);
    };
    toastListeners.add(handler);
    return () => toastListeners.delete(handler);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.tone}${t.exit ? ' exit' : ''}`}>
          {t.tone === 'success' && <Icon name="check" size={16} />}
          {t.tone === 'danger' && <Icon name="x" size={16} />}
          {t.tone === 'warning' && <Icon name="flag" size={16} />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Loading Skeleton ───────────────────────────────────── */
export function Skeleton({ width, height = 14, className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width: width || '100%', height }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="card card-padded">
      <Skeleton height={12} width="40%" />
      <Skeleton height={28} width="30%" className="skeleton-line" />
      <Skeleton height={12} width="80%" />
    </div>
  );
}

/* ── Empty State ────────────────────────────────────────── */
export function EmptyState({ icon = '📭', title, message }) {
  return (
    <div className="empty-state animate-fade-in">
      <div className="empty-state-icon">{icon}</div>
      <h4>{title}</h4>
      <p>{message}</p>
    </div>
  );
}

/* ── Page Wrapper (with animation) ──────────────────────── */
export function PageSection({ children, className = '' }) {
  return (
    <section className={`animate-slide-up ${className}`}>
      {children}
    </section>
  );
}

'use client';

import { useEffect } from 'react';

/** Registra el service worker (solo en producción) para que la app funcione offline. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sin service worker la app sigue funcionando; solo pierde el modo offline.
    });
  }, []);
  return null;
}

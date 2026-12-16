import React from 'react';
import Chip from '@mui/material/Chip';
import type { Page } from 'store/store';

async function latestResume() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(
      new URL('/pages.json', process.env.REACT_APP_FIREBASE_DATABASE_URL),
      {
        cache: 'no-store',
        signal: controller.signal,
      },
    );
    if (!response.ok) throw new Error('Resume unavailable');
    const pages: Record<string, Page> = await response.json();
    const items = Object.values(pages).find(
      (page) => page.routeName === 'resume',
    )?.components;
    if (!items?.length) throw new Error('Missing resume');
    return items;
  } finally {
    window.clearTimeout(timer);
  }
}

export default function DownloadCV() {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(false);
  async function download() {
    setError(false);
    setBusy(true);
    try {
      const [items, { resumePdf }] = await Promise.all([
        latestResume(),
        import('./resumePdf'),
      ]);
      const file = await resumePdf(items);
      const anchor = document.createElement('a');
      anchor.download = 'Pavlo_Yakhontov_CV.pdf';
      anchor.href = URL.createObjectURL(file);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(anchor.href), 60000);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Chip
        component="button"
        type="button"
        clickable
        disabled={busy}
        onClick={download}
        label={busy ? 'Preparing…' : 'Download CV'}
        title="Download the latest CV as a PDF"
      />
      {error && (
        <span role="alert" style={{ flexBasis: '100%' }}>
          Couldn’t download the latest CV. Please try again.
        </span>
      )}
    </>
  );
}

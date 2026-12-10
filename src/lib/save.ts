import { useEffect, useState } from 'react';
import { downloadBlob } from './certificate';
import { HOSTED } from './env';

/**
 * File saving that works in both builds.
 * Normal build: a regular browser download.
 * Hosted build: the host page's `downloads` capability, which asks the viewer to confirm.
 */
interface HostDownloads {
  save: (r: { filename: string; data: Blob | string }) => Promise<unknown>;
}
type ClaudeHost = { use: (name: string) => Promise<unknown> };

let pending: Promise<HostDownloads | null> | null = null;

function hostDownloads(): Promise<HostDownloads | null> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude;
  if (!host?.use) return Promise.resolve(null);
  pending ??= host
    .use('downloads')
    .then((d) => (d as HostDownloads | null) ?? null)
    .catch(() => null);
  return pending;
}

export type SaveOutcome = 'saved' | 'declined' | 'unavailable';

export async function saveFile(data: Blob | string, filename: string): Promise<SaveOutcome> {
  if (!HOSTED) {
    downloadBlob(typeof data === 'string' ? new Blob([data], { type: 'application/json' }) : data, filename);
    return 'saved';
  }
  const d = await hostDownloads();
  if (!d) return 'unavailable';
  try {
    await d.save({ filename, data });
    return 'saved';
  } catch (err) {
    return (err as { code?: string })?.code === 'declined' ? 'declined' : 'unavailable';
  }
}

/** Whether saving files is possible in this view. Always true outside the hosted build. */
export function useCanSave(): boolean {
  const [ok, setOk] = useState(!HOSTED);
  useEffect(() => {
    if (!HOSTED) return;
    let alive = true;
    const check = () =>
      hostDownloads().then((d) => {
        if (alive) setOk(!!d);
      });
    void check();
    // The host may attach its bridge shortly after load.
    const timer = window.setTimeout(() => {
      pending = null;
      void check();
    }, 1500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);
  return ok;
}

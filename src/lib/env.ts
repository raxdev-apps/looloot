/**
 * True for the single-file build hosted inside a sandboxed page (claude.ai artifact).
 * There, downloads, Web Share and service workers are blocked, so the UI offers
 * copy/paste and save-image alternatives instead of pretending those work.
 */
export const HOSTED = import.meta.env.VITE_HOSTED === '1';

/**
 * Public address used in invite links. Set VITE_SHARE_URL at build time to force one
 * (the hosted build does); otherwise the page's own address is used.
 */
export function shareBase(): string {
  const fixed = import.meta.env.VITE_SHARE_URL as string | undefined;
  if (fixed) return fixed;
  return `${window.location.origin}${window.location.pathname}`;
}

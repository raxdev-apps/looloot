/**
 * Renders an achievement certificate to a PNG with the Canvas API,
 * then downloads it or hands it to the Web Share API when the device supports file sharing.
 */

export interface CertificateInput {
  heading: string;
  presented: string;
  earnedLine: string;
  name: string;
  jobTitle: string;
  title: string;
  description: string;
  emoji: string;
  dateLabel: string;
  footerLabel: string;
  footerValue: string;
  tierLabel: string;
  tierColor: string;
  dark: boolean;
}

const W = 1600;
const H = 1130;

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Same mark as the app logo: green RAXDEV-style tile with the white toilet glyph. */
function drawMark(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s / 64, s / 64);
  roundRect(c, 0, 0, 64, 64, 16);
  c.fillStyle = '#0F8A55';
  c.fill();
  c.translate(12.8, 12.8);
  c.scale(1.6, 1.6);
  c.strokeStyle = '#fff';
  c.lineWidth = 2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const d of ['M15.5 3h3.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-5a1.5 1.5 0 0 1 1.5-1.5z', 'M3 11h18', 'M4 11c0 3.9 3.1 7 7 7h2c3 0 5.5-2.3 5.9-5.2', 'M10 18l-.8 3h6.3l-.8-3']) {
    c.stroke(new Path2D(d));
  }
  c.beginPath();
  c.arc(7, 5.5, 2.5, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

function wrap(c: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (c.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderCertificate(input: CertificateInput): Promise<Blob> {
  if (document.fonts?.ready) await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Canvas unavailable');

  const ink = input.dark ? '#ECF3EE' : '#0D1F17';
  const muted = input.dark ? '#8FA69A' : '#5A6F64';
  const display = '"Bricolage Grotesque", "Instrument Sans", system-ui, sans-serif';
  const body = '"Instrument Sans", system-ui, sans-serif';

  // Background with porcelain tile grid.
  c.fillStyle = input.dark ? '#0A1310' : '#F2F5F0';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = input.dark ? 'rgba(220,255,235,0.05)' : 'rgba(10,40,25,0.06)';
  c.lineWidth = 2;
  for (let x = 0; x <= W; x += 80) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, H);
    c.stroke();
  }
  for (let y = 0; y <= H; y += 80) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  const glow = c.createRadialGradient(W / 2, 120, 50, W / 2, 120, 900);
  glow.addColorStop(0, input.dark ? 'rgba(59,224,143,0.22)' : 'rgba(14,159,92,0.14)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);

  // Card.
  roundRect(c, 70, 70, W - 140, H - 140, 48);
  c.fillStyle = input.dark ? 'rgba(19,35,29,0.92)' : 'rgba(255,255,255,0.94)';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = input.tierColor;
  c.stroke();
  roundRect(c, 92, 92, W - 184, H - 184, 34);
  c.lineWidth = 1.5;
  c.strokeStyle = input.dark ? 'rgba(220,255,235,0.12)' : 'rgba(10,40,25,0.12)';
  c.stroke();

  // Header.
  drawMark(c, 150, 150, 72);
  c.fillStyle = ink;
  c.font = `700 40px ${display}`;
  c.textBaseline = 'middle';
  c.fillText('LooLoot', 240, 176);
  c.fillStyle = muted;
  c.font = `700 20px ${body}`;
  c.fillText('by RAXDEV', 241, 210);
  c.textAlign = 'right';
  c.font = `600 26px ${body}`;
  c.fillStyle = input.tierColor;
  c.fillText(input.tierLabel, W - 150, 188);

  c.textAlign = 'center';
  c.fillStyle = muted;
  c.font = `500 30px ${body}`;
  c.fillText(input.heading, W / 2, 300);

  c.font = `130px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  c.fillText(input.emoji, W / 2, 420);

  c.fillStyle = muted;
  c.font = `500 28px ${body}`;
  c.fillText(input.presented, W / 2, 530);

  c.fillStyle = ink;
  c.font = `800 72px ${display}`;
  c.fillText(input.name, W / 2, 605);
  if (input.jobTitle) {
    c.fillStyle = muted;
    c.font = `500 28px ${body}`;
    c.fillText(input.jobTitle, W / 2, 662);
  }

  c.fillStyle = muted;
  c.font = `500 28px ${body}`;
  c.fillText(input.earnedLine, W / 2, 728);

  c.fillStyle = input.dark ? '#3BE08F' : '#0E9F5C';
  c.font = `800 84px ${display}`;
  c.fillText(input.title, W / 2, 808);

  c.fillStyle = ink;
  c.font = `400 30px ${body}`;
  wrap(c, input.description, 1000).forEach((line, i) => c.fillText(line, W / 2, 880 + i * 40));

  // Footer.
  c.textAlign = 'left';
  c.fillStyle = muted;
  c.font = `500 24px ${body}`;
  c.fillText(input.dateLabel, 150, H - 150);
  c.textAlign = 'right';
  c.fillText(`${input.footerLabel}: ${input.footerValue}`, W - 150, H - 150);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create image'))), 'image/png'),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** True when this browser can share image files (most mobile browsers). */
export function canShareFiles(): boolean {
  try {
    const probe = new File([new Blob()], 'probe.png', { type: 'image/png' });
    return typeof navigator !== 'undefined' && !!navigator.canShare && navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/** Returns 'shared', 'cancelled' or throws. */
export async function shareBlob(blob: Blob, filename: string, text: string): Promise<'shared' | 'cancelled'> {
  const file = new File([blob], filename, { type: 'image/png' });
  try {
    await navigator.share({ files: [file], text, title: 'LooLoot' });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    throw err;
  }
}

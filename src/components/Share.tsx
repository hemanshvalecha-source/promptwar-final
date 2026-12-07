// WhatsApp share + QR code.
import qrcode from 'qrcode-generator';
import Icon from './Icon';
import { CONFIG } from '../config';
import type { Result } from '../lib/store';

export function shareText(r: Result) {
  return `*${CONFIG.name}*: ${r.title}\n\n${r.summary}\n\n${r.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.detail}`).join('\n')}\n\nTry it: ${location.origin}`;
}
export function WhatsAppButton({ r }: { r: Result }) {
  return <a className="btn wa" href={`https://wa.me/?text=${encodeURIComponent(shareText(r))}`} target="_blank" rel="noreferrer"><Icon n="share" />WhatsApp</a>;
}
export function QR({ value, size = 240 }: { value: string; size?: number }) {
  const q = qrcode(0, 'M'); q.addData(value); q.make();
  return <div className="qr" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) }} role="img" aria-label="QR code" />;
}

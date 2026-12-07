// Text-based PDF of a result (small, sharp, works offline). jsPDF loads only when used.
import { CONFIG, THEME } from '../config';
import type { Result } from './store';

export async function downloadPdf(r: Result) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' }); const W = doc.internal.pageSize.getWidth(); const M = 48; let y = 0;
  const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] as [number, number, number];
  doc.setFillColor(...hex(THEME.primary)); doc.rect(0, 0, W, 86, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text(CONFIG.name, M, 44);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text(CONFIG.tagline, M, 64); y = 120;
  const block = (title: string, lines: string[]) => {
    if (!lines.length) return; if (y > 740) { doc.addPage(); y = 60; }
    doc.setTextColor(...hex(THEME.primary)); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(title, M, y); y += 18;
    doc.setTextColor(30, 30, 30); doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
    lines.forEach((l) => { doc.splitTextToSize(l, W - M * 2).forEach((s: string) => { if (y > 790) { doc.addPage(); y = 60; } doc.text(s, M, y); y += 15; }); y += 4; }); y += 10;
  };
  // Note: core PDF fonts cannot draw Devanagari; Hindi results are best shared via WhatsApp or read aloud.
  block('Your question', [r.input]); block(r.title, [r.summary]); block('Key points', r.points.map((p) => '• ' + p));
  block('Action plan', r.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.detail}`)); block('Tips', r.tips.map((p) => '• ' + p));
  block('Useful links', CONFIG.links.map((l) => `${l.label}: ${l.url.replace('{q}', encodeURIComponent(r.input))}`));
  doc.setFontSize(9); doc.setTextColor(120, 120, 120);
  doc.text(`${r.source === 'ai' ? 'Generated with AI' : 'On-device demo answer'} · ${new Date(r.at).toLocaleString('en-IN')} · ${location.host}`, M, 820);
  doc.save(`${CONFIG.name.replace(/\W+/g, '-')}-${r.id}.pdf`);
}

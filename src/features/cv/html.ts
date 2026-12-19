import type { CvDocument } from './template';

/**
 * HTML for the PDF export of the fixed template. Same structure as the on-screen preview (CvView):
 * single column, centred name and contact line, uppercase section headings with a rule.
 * Fonts and colours are kept plain for ATS parsers; the colour values mirror src/theme.
 */
const INK = '#1D1730';
const MUTED = '#6B6580';

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function renderCvHtml(cv: CvDocument): string {
  const e = escapeHtml;
  const sections = cv.sections
    .map((s) => {
      const items = s.items
        .map((it) => {
          const head =
            it.heading || it.meta
              ? `<div class="row"><span class="h">${e(it.heading)}</span>${it.meta ? `<span class="m">${e(it.meta)}</span>` : ''}</div>`
              : '';
          const sub = it.subheading ? `<div class="m">${e(it.subheading)}</div>` : '';
          const plain = s.key === 'summary' || s.key === 'skills';
          const body = plain
            ? it.bullets.map((b) => `<p>${e(b)}</p>`).join('')
            : it.bullets.length
              ? `<ul>${it.bullets.map((b) => `<li>${e(b)}</li>`).join('')}</ul>`
              : '';
          return `<div class="item">${head}${sub}${body}</div>`;
        })
        .join('');
      return `<section><h2>${e(s.title.toUpperCase())}</h2>${items}</section>`;
    })
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${e(cv.name)} - CV</title><style>
@page { size: A4; margin: 18mm 16mm; }
body { font-family: Inter, Arial, Helvetica, sans-serif; color: ${INK}; font-size: 11pt; line-height: 1.4; margin: 0; }
h1 { text-align: center; font-size: 20pt; margin: 0 0 4px; }
.contact { text-align: center; color: ${MUTED}; font-size: 9.5pt; margin-bottom: 8px; }
h2 { font-size: 10pt; letter-spacing: 1px; margin: 14px 0 4px; padding-bottom: 2px; border-bottom: 1px solid ${INK}; }
.item { margin: 6px 0; }
.row { display: flex; justify-content: space-between; gap: 12px; }
.h { font-weight: 600; }
.m { color: ${MUTED}; font-size: 9.5pt; }
ul { margin: 2px 0 0 18px; padding: 0; } li { margin: 1px 0; } p { margin: 2px 0; }
</style></head><body><h1>${e(cv.name)}</h1><div class="contact">${cv.contact.map(e).join(' &nbsp;|&nbsp; ')}</div>${sections}</body></html>`;
}

/** "Ayesha Khan" -> "Ayesha_Khan_CV.pdf" */
export function cvFileName(name: string): string {
  const base = name.trim().replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'My';
  return `${base}_CV.pdf`;
}

import { cvFileName, escapeHtml, renderCvHtml } from '../html';
import type { CvDocument } from '../template';

const cv: CvDocument = {
  name: 'Ayesha <Khan>',
  contact: ['a@example.com', 'Lahore'],
  sections: [
    { key: 'summary', title: 'Summary', items: [{ heading: '', bullets: ['Hello & welcome'] }] },
    { key: 'education', title: 'Education', items: [{ heading: 'BS CS', subheading: 'UCP', meta: '2021 – Present', bullets: ['Grade: 3.6'] }] },
  ],
};

describe('CV PDF html', () => {
  it('renders every section of the template in order, escaped', () => {
    const html = renderCvHtml(cv);
    expect(html).toContain('<h1>Ayesha &lt;Khan&gt;</h1>');
    expect(html.indexOf('SUMMARY')).toBeLessThan(html.indexOf('EDUCATION'));
    expect(html).toContain('<p>Hello &amp; welcome</p>');
    expect(html).toContain('<li>Grade: 3.6</li>');
    expect(html).toContain('2021 – Present');
  });
  it('escapes quotes', () => expect(escapeHtml(`"x" 'y'`)).toBe('&quot;x&quot; &#39;y&#39;'));
  it('makes a safe file name', () => {
    expect(cvFileName('Ayesha Khan')).toBe('Ayesha_Khan_CV.pdf');
    expect(cvFileName('  ')).toBe('My_CV.pdf');
  });
});

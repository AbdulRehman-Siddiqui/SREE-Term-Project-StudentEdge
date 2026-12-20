import { RESPONSE_LABELS, responseBlocker, responseCountLabel, responseId } from '../rules/claim';

describe('lost & found responses', () => {
  it('"I found this" and "This is mine" are separate responses per person', () => {
    expect(responseId('i1', 'u1', 'found')).toBe('i1_u1_found');
    expect(responseId('i1', 'u1', 'mine')).toBe('i1_u1_mine');
    expect(RESPONSE_LABELS.found.action).toBe('I found this');
    expect(RESPONSE_LABELS.mine.action).toBe('This is mine');
  });
  it('only open items reported by someone else', () => {
    expect(responseBlocker('u1', { reporterId: 'u2', status: 'open' })).toBeNull();
    expect(responseBlocker('u1', { reporterId: 'u1', status: 'open' })).toMatch(/own report/);
    expect(responseBlocker('u1', { reporterId: 'u2', status: 'resolved' })).toMatch(/returned/);
  });
  it('counts each type separately', () => {
    expect(responseCountLabel({})).toBeNull();
    expect(responseCountLabel({ found: 1 })).toBe('1 found it');
    expect(responseCountLabel({ found: 2, mine: 1 })).toBe('2 found it · 1 say it is theirs');
  });
});

import { firstName, initials } from '../name';

describe('display name helpers', () => {
  it('skips honorifics', () => {
    expect(firstName('Dr. Sara Ahmed')).toBe('Sara');
    expect(initials('Dr. Sara Ahmed')).toBe('SA');
    expect(firstName('Prof Ali Raza')).toBe('Ali');
  });
  it('handles plain names', () => {
    expect(firstName('Ayesha Khan')).toBe('Ayesha');
    expect(initials('Ayesha')).toBe('A');
  });
});

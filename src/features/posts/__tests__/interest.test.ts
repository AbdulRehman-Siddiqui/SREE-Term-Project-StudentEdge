import { interestBlocker, interestCountLabel, interestId } from '../rules/interest';

describe('post interest', () => {
  it('uses one id per student per post', () => {
    expect(interestId('p1', 'u1')).toBe('p1_u1');
  });
  it('only students can express interest, never on their own post', () => {
    expect(interestBlocker('student', 'u1', { authorId: 'a1' })).toBeNull();
    expect(interestBlocker('faculty', 'u1', { authorId: 'a1' })).toMatch(/Only students/);
    expect(interestBlocker('alumnus', 'a1', { authorId: 'a1' })).toMatch(/Only students/);
    expect(interestBlocker('student', 'a1', { authorId: 'a1' })).toMatch(/own post/);
  });
  it('labels counts', () => {
    expect(interestCountLabel(1)).toBe('1 student interested');
    expect(interestCountLabel(3)).toBe('3 students interested');
  });
});

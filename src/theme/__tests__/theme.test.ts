import { colors, fonts, radius, sizes } from '..';

describe('design tokens', () => {
  it('uses the Student-Edge brand colours', () => {
    expect(colors.primary).toBe('#5B2C9F');
    expect(colors.accent).toBe('#F5A623');
    expect(colors.background).toBe('#F8F7FB');
  });

  it('keeps buttons 48px high with a 12px radius', () => {
    expect(sizes.buttonHeight).toBe(48);
    expect(radius.md).toBe(12);
  });

  it('uses Inter', () => {
    expect(fonts.regular).toMatch(/^Inter_/);
  });
});

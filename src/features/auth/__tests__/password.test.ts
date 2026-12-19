import { isValidEmail, validatePassword } from '../rules/password';

describe('alumni password and email checks', () => {
  it('requires 8+ characters with a letter and a number', () => {
    expect(validatePassword('short1')).toMatch(/8 characters/);
    expect(validatePassword('allletters')).toMatch(/letter and one number/);
    expect(validatePassword('12345678')).toMatch(/letter and one number/);
    expect(validatePassword('graduate2024')).toBeNull();
  });
  it('checks email format', () => {
    expect(isValidEmail('ali.raza@gmail.com')).toBe(true);
    expect(isValidEmail('ali.raza@gmail')).toBe(false);
    expect(isValidEmail('not an email')).toBe(false);
  });
});

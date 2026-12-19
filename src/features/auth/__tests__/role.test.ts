import { detectUcpRole, isUcpEmail } from '../rules/role';

describe('UCP account role detection', () => {
  it('accepts only @ucp.edu.pk addresses', () => {
    expect(isUcpEmail('sara.ahmed@ucp.edu.pk')).toBe(true);
    expect(isUcpEmail('Sara.Ahmed@UCP.EDU.PK')).toBe(true);
    expect(isUcpEmail('someone@gmail.com')).toBe(false);
    expect(isUcpEmail('x@student.ucp.edu.pk')).toBe(false);
    expect(isUcpEmail('x@ucp.edu.pk.evil.com')).toBe(false);
    expect(isUcpEmail('')).toBe(false);
    expect(isUcpEmail(null)).toBe(false);
  });

  it('treats roll-number mailboxes as students', () => {
    expect(detectUcpRole('l1f21bscs0123@ucp.edu.pk')).toBe('student');
  });

  it('treats other UCP mailboxes as faculty', () => {
    expect(detectUcpRole('sara.ahmed@ucp.edu.pk')).toBe('faculty');
  });

  it('uses the admin list', () => {
    expect(detectUcpRole('Admin@ucp.edu.pk', ['admin@ucp.edu.pk'])).toBe('admin');
  });

  it('returns null for non-UCP accounts', () => {
    expect(detectUcpRole('l1f21bscs0123@gmail.com')).toBeNull();
  });
});

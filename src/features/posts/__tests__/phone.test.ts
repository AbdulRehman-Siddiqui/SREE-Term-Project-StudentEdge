import { containsPhoneNumber, PHONE_MASK, redactPhoneNumbers } from '../rules/phone';

describe('phone number hiding', () => {
  it.each([
    '03001234567',
    '0300-1234567',
    '0300 123 4567',
    '+92 300 1234567',
    '+923001234567',
    '0092 300 1234567',
    '(042) 3588-0007',
    '042-35880007',
  ])('detects %s', (phone) => {
    expect(containsPhoneNumber(`Call me on ${phone} today`)).toBe(true);
    expect(redactPhoneNumbers(`Call me on ${phone} today`)).toBe(`Call me on ${PHONE_MASK} today`);
  });

  it.each(['Batch 2019-2023', 'Stipend PKR 150,000', 'Room 12, Block C', 'L1F21BSCS0123', 'Version 1.0.2'])(
    'leaves %s alone',
    (text) => {
      expect(containsPhoneNumber(text)).toBe(false);
      expect(redactPhoneNumbers(text)).toBe(text);
    },
  );

  it('masks every number in a long text', () => {
    const text = 'WhatsApp 0321-7654321 or office 042-35880007.';
    expect(redactPhoneNumbers(text)).toBe(`WhatsApp ${PHONE_MASK} or office ${PHONE_MASK}.`);
  });
});

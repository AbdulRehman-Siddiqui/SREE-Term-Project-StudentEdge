import { validateItem } from '../rules/validateItem';

const ok = { kind: 'lost' as const, description: 'Black Casio calculator with name on back', location: 'Library, 2nd floor', photoUri: 'file:///photo.jpg' };

describe('lost and found validation', () => {
  it('accepts a complete report', () => expect(validateItem(ok)).toEqual({}));
  it('requires kind, description, location and photo', () => {
    expect(validateItem({ kind: null, description: '', location: ' ', photoUri: null })).toEqual({
      kind: 'Choose lost or found.',
      description: 'Description is required.',
      location: 'Location is required.',
      photoUri: 'A photo is required.',
    });
  });
  it('checks description length and phone numbers', () => {
    expect(validateItem({ ...ok, description: 'Keys' }).description).toMatch(/at least 10/);
    expect(validateItem({ ...ok, description: 'Blue bottle, call 0300-1234567' }).description).toMatch(/phone/);
  });
});

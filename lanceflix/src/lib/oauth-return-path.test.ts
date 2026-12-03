import { describe, expect, it } from 'vitest';
import { oauthReturnPath } from './oauth-return-path';
describe('OAuth return boundary', () => {
  it('preserves the local authorization query and fragment', () => expect(oauthReturnPath('/.lovable/oauth/consent?authorization_id=abc#decision')).toBe('/.lovable/oauth/consent?authorization_id=abc#decision'));
  it.each(['//outside.invalid', '/\\outside.invalid', '/\noutside.invalid', 'https://outside.invalid', '/%2f%2foutside.invalid'])('rejects or keeps encoded paths on the same origin: %s', value => {
    const result = oauthReturnPath(value);
    expect(new URL(result, 'https://app.invalid').origin).toBe('https://app.invalid');
    if (!value.includes('%')) expect(result).toBe('/');
  });
});

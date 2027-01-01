import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeProfileStorage, saveProfile, findProfile, normalizeAlias } from '../src/utils/profiles.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  };
}

test('legacy fields are stripped without losing existing profile identifiers or progress', () => {
  const profile = { email: 'old@example.invalid', name: 'Old', avatarColor: '#123456', password: 'test-only' };
  const storage = memoryStorage({
    ecotrace_registered_users: JSON.stringify([profile]),
    ecotrace_current_user: JSON.stringify(profile),
    'ecotrace_old@example.invalid_onboarded': 'true'
  });
  sanitizeProfileStorage(storage);
  assert.equal(storage.getItem('ecotrace_registered_users').includes('password'), false);
  assert.equal(storage.getItem('ecotrace_current_user').includes('password'), false);
  assert.equal(findProfile(storage, profile.email).email, profile.email);
  assert.equal(storage.getItem('ecotrace_old@example.invalid_onboarded'), 'true');
});

test('new profiles accept only valid local aliases and never store credentials', () => {
  const storage = memoryStorage();
  const created = saveProfile(storage, 'Explorer', 'My_Alias', '#7FB069');
  assert.equal(created.email, 'my_alias@example.invalid');
  assert.deepEqual(findProfile(storage, 'MY_ALIAS'), created);
  assert.equal(saveProfile(storage, 'Duplicate', 'my_alias', '#7FB069'), null);
  assert.equal(normalizeAlias('real@email.example'), null);
  assert.equal(storage.getItem('ecotrace_registered_users').includes('password'), false);
});

test('invalid saved profile registry is safely reset with a demo profile', () => {
  const storage = memoryStorage({ ecotrace_registered_users: '{bad-json' });
  sanitizeProfileStorage(storage);
  assert.equal(findProfile(storage, 'demo@ecotrace.com').name, 'Demo Explorer');
});

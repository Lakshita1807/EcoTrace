const PROFILE_KEY = 'ecotrace_registered_users';
const SESSION_KEY = 'ecotrace_current_user';

export const demoProfile = Object.freeze({
  email: 'demo@ecotrace.com',
  name: 'Demo Explorer',
  avatarColor: '#7FB069'
});

function profileOnly(value) {
  if (!value || typeof value.email !== 'string' || typeof value.name !== 'string') {
    return null;
  }
  return {
    email: value.email,
    name: value.name,
    avatarColor: typeof value.avatarColor === 'string' && /^#[0-9a-f]{6}$/i.test(value.avatarColor)
      ? value.avatarColor : '#7FB069'
  };
}

export function loadProfiles(storage) {
  const raw = storage.getItem(PROFILE_KEY);
  let values;
  try {
    values = JSON.parse(raw);
  } catch {
    values = null;
  }
  const profiles = Array.isArray(values) ? values.map(profileOnly).filter(Boolean) : [];
  if (!profiles.some(profile => profile.email.toLowerCase() === demoProfile.email)) {
    profiles.push(demoProfile);
  }
  // Remove old plaintext password fields and any unexpected fields on first load.
  const clean = JSON.stringify(profiles);
  if (raw !== clean) storage.setItem(PROFILE_KEY, clean);
  return profiles;
}

export function sanitizeProfileStorage(storage) {
  loadProfiles(storage);
  const current = storage.getItem(SESSION_KEY);
  if (!current) return;
  let clean;
  try {
    clean = profileOnly(JSON.parse(current));
  } catch {
    clean = null;
  }
  if (clean) storage.setItem(SESSION_KEY, JSON.stringify(clean));
  else storage.removeItem(SESSION_KEY);
}

export function normalizeAlias(alias) {
  const trimmed = alias.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_.-]{2,63}$/.test(trimmed)
    ? trimmed + '@example.invalid' : null;
}

export function saveProfile(storage, name, alias, avatarColor) {
  const email = normalizeAlias(alias);
  if (!email || !name.trim()) return null;
  const profiles = loadProfiles(storage);
  if (profiles.some(profile => profile.email.toLowerCase() === email)) return null;
  const profile = profileOnly({ email, name: name.trim(), avatarColor });
  storage.setItem(PROFILE_KEY, JSON.stringify([...profiles, profile]));
  return profile;
}

export function findProfile(storage, alias) {
  const value = alias.trim().toLowerCase();
  const email = normalizeAlias(value) || value;
  return loadProfiles(storage).find(profile => profile.email.toLowerCase() === email) || null;
}

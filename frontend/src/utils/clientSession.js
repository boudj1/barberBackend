// Client "session" persistence — the clientId (queue row id) acts as a public
// ticket, so we just remember it in localStorage instead of a real auth flow.

const STORAGE_KEY = 'barbershop_client_session';
const ACTIVE_STATUSES = ['waiting', 'called', 'confirmed'];

export function isActiveStatus(status) {
  return ACTIVE_STATUSES.includes(status);
}

export function getClientSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

export function saveClientSession(client) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        clientId: client.id,
        name: client.name,
        phone: client.phone,
        savedAt: Date.now(),
      })
    );
  } catch (err) {
    // localStorage unavailable (private mode, quota, etc.) — nothing to do
  }
}

export function clearClientSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // ignore
  }
}

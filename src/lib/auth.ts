// Device demo accounts (adapted from our JanSahayak build). Password stored only as a salted PBKDF2-SHA256 hash, never plain text.
// Nothing leaves this device; no real email is sent.
import type { Role } from './roles';
const enc = new TextEncoder(); const K = 'ms-accounts';
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)));
async function hash(pw: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 150000, hash: 'SHA-256' }, key, 256));
}
export interface Acct { id: string; username: string; email: string; role: Role; salt: string; hash: string }
const accts = (): Acct[] => { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch { return []; } };
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export function strength(pw: string) { let s = 0; if (pw.length >= 8) s++; if (pw.length >= 12) s++; if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++; if (/\d/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++; return Math.min(4, s); }
export async function signUp(p: { username: string; email: string; password: string; role: Role }) {
  const u = p.username.trim();
  if (!/^[A-Za-z0-9_.]{3,20}$/.test(u)) throw new Error('Username: 3–20 letters, numbers, _ or .');
  if (!emailOk(p.email)) throw new Error('Please enter a valid email.');
  if (p.password.length < 8 || strength(p.password) < 2) throw new Error('Password: at least 8 characters with letters and numbers.');
  const list = accts();
  if (list.some((a) => a.email.toLowerCase() === p.email.trim().toLowerCase())) throw new Error('An account with this email already exists on this device.');
  if (list.some((a) => a.username.toLowerCase() === u.toLowerCase())) throw new Error('That username is taken on this device.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const a: Acct = { id: 'u_' + crypto.randomUUID().slice(0, 8), username: u, email: p.email.trim(), role: p.role, salt: b64(salt), hash: await hash(p.password, salt) };
  localStorage.setItem(K, JSON.stringify([...list, a])); return a;
}
export async function signIn(id: string, password: string) {
  const k = id.trim().toLowerCase(); const a = accts().find((x) => x.email.toLowerCase() === k || x.username.toLowerCase() === k);
  await new Promise((r) => setTimeout(r, 300));
  if (!a) throw new Error('Email/username or password is incorrect.');
  const salt = Uint8Array.from(atob(a.salt), (c) => c.charCodeAt(0));
  if ((await hash(password, salt)) !== a.hash) throw new Error('Email/username or password is incorrect.');
  return a;
}

// Worker des Galeries de Léa : sert le site statique et protège les galeries privées par code.
import { CODE_HASHES, PEPPER } from './access.js';

const COOKIE_DAYS = 30;
const enc = new TextEncoder();

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const tokenFor = (slug) => sha256(`${slug}|${CODE_HASHES[slug]}|${PEPPER}`);
const cookieName = (slug) => `ga_${slug.replace(/[^a-z0-9]/g, '_')}`;

function readCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

function redirect(location, extraHeaders = {}) {
  return new Response(null, { status: 303, headers: { Location: location, 'Cache-Control': 'no-store', ...extraHeaders } });
}

async function handleAccess(request) {
  if (request.method !== 'POST') return new Response('Méthode non autorisée', { status: 405 });
  const form = await request.formData();
  const slug = String(form.get('album') || '');
  const code = String(form.get('code') || '').trim();
  if (!Object.prototype.hasOwnProperty.call(CODE_HASHES, slug)) return redirect('/galeries-privees/');
  const ok = safeEqual(await sha256(code), CODE_HASHES[slug]);
  if (!ok) return redirect(`/galeries-privees/${slug}/?erreur=1`);
  const token = await tokenFor(slug);
  const cookie = `${cookieName(slug)}=${token}; Path=/prive/${slug}/; Max-Age=${COOKIE_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
  return redirect(`/prive/${slug}/`, { 'Set-Cookie': cookie });
}

async function handlePrivate(request, env, url) {
  const slug = url.pathname.split('/')[2] || '';
  const isPage = url.pathname === `/prive/${slug}/` || url.pathname === `/prive/${slug}`;
  const allowed = Object.prototype.hasOwnProperty.call(CODE_HASHES, slug)
    && safeEqual(readCookie(request, cookieName(slug)) || '', await tokenFor(slug));
  if (!allowed) {
    if (isPage) return redirect(`/galeries-privees/${slug}/`);
    return new Response('Introuvable', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  const res = await env.ASSETS.fetch(request);
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, max-age=3600');
  out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/acces') return handleAccess(request);
    if (url.pathname.startsWith('/prive/')) return handlePrivate(request, env, url);
    return env.ASSETS.fetch(request);
  },
};

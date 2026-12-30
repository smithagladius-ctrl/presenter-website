import { put } from '@vercel/blob';

const ROLES = ['Videographer','Video editor','Photographer','Production team','Interior or architecture studio'];
const reply = (status, ok) => Response.json({ ok }, { status });

export async function POST(request) {
  let f;
  try {
    const raw = await request.text();
    if (raw.length > 10000) return reply(413, false);
    f = new URLSearchParams(raw);
  } catch { return reply(400, false); }
  if (f.get('company')) return reply(200, true); // bot trap
  const get = k => (f.get(k) || '').trim().slice(0, 3000);
  const e = { name: get('name'), email: get('email'), phone: get('phone'), role: get('role'), portfolio: get('portfolio'), message: get('message'), received: new Date().toISOString() };
  if (!e.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email) || !ROLES.includes(e.role) || !e.message) return reply(400, false);
  try {
    await put(`enquiries/${e.received.replace(/[:.]/g, '-')}.json`, JSON.stringify(e, null, 2), { access: 'private', addRandomSuffix: true, contentType: 'application/json' });
  } catch (err) {
    console.error(err);
    return reply(500, false);
  }
  return reply(200, true);
}

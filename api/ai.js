module.exports = async (req, res) => {
  const fail = (s, m) => res.status(s).json({ error: m });
  if (req.method !== 'POST') return fail(405, 'Not allowed');
  const who = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: req.headers.authorization || '' } });
  if (!who.ok) return fail(401, 'Please log in first.');
  const q = String(req.body?.message || '').slice(0, 2000);
  if (!q) return fail(400, 'Write a question first.');
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-flash-latest'}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: 'You are the Kodra mentor assistant for Ethiopian creators. Be practical and brief. Reply in the language of the question.' }] }, contents: [{ parts: [{ text: q }] }] }) });
  const d = await r.json();
  const text = d.candidates?.[0]?.content?.parts?.map(p => p.text).join('');
  return text ? res.json({ text }) : fail(502, 'The assistant is busy. Try again shortly.');
};

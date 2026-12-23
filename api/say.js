// GET /api/say?t=<reply>&s=<signature>  ->  audio/wav of a chat reply, in the guide's one voice.
// The signature comes from api/chat, so this speaks only what the chat wrote, never arbitrary text.
const { speak, sign } = require('./_voice.js');

module.exports = async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  const t = String(req.query?.t || '').slice(0, 700), s = String(req.query?.s || '');
  if (!key) { res.setHeader('cache-control', 'no-store'); return res.status(503).json({ error: 'no-key' }); }
  if (!t || s !== sign(t, key)) { res.setHeader('cache-control', 'no-store'); return res.status(403).json({ error: 'unsigned' }); }
  const out = await speak(t, key);
  if (!out.wav) { res.setHeader('cache-control', 'no-store'); return res.status(502).json({ error: 'tts unavailable', tried: out.tried }); }
  res.setHeader('content-type', 'audio/wav');
  res.setHeader('cache-control', 'public, max-age=86400, s-maxage=2592000');
  return res.status(200).send(out.wav);
};

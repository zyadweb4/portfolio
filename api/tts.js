// GET /api/tts?id=home  ->  audio/wav of that fixed line, in the guide's one voice (api/_voice.js).
// Only the lines in guide-lines.json can be spoken, and the CDN caches each one, so every line is generated once.
// Lines that have a recorded file in assets/voice/ never come here.
const LINES = require('../guide-lines.json');
const { speak } = require('./_voice.js');

module.exports = async (req, res) => {
  const id = String(req.query?.id || '');
  const line = LINES[id];
  if (!line) return res.status(404).json({ error: 'unknown line' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) { res.setHeader('cache-control', 'no-store'); return res.status(503).json({ error: 'no-key' }); }
  const out = await speak(line.say, key);
  if (!out.wav) { res.setHeader('cache-control', 'no-store'); return res.status(502).json({ error: 'tts unavailable', tried: out.tried }); }
  res.setHeader('content-type', 'audio/wav');
  res.setHeader('cache-control', 'public, max-age=86400, s-maxage=31536000, immutable');
  return res.status(200).send(out.wav);
};

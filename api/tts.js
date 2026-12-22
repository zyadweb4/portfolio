// GET /api/tts?id=home  ->  audio/wav of that fixed line, spoken by Gemini.
// Only the lines in guide-lines.json can be spoken, and the CDN caches each one, so every line is generated once.
const LINES = require('../guide-lines.json');

const VOICE = process.env.GEMINI_TTS_VOICE || 'Puck';
const STYLE = 'Say this in a warm, friendly, confident young Egyptian man\'s voice, natural pace, like greeting a visitor to your own website: ';

function wav(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

module.exports = async (req, res) => {
  const id = String(req.query?.id || '');
  const line = LINES[id];
  if (!line) return res.status(404).json({ error: 'unknown line' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) { res.setHeader('cache-control', 'no-store'); return res.status(503).json({ error: 'no-key' }); }

  const models = [process.env.GEMINI_TTS_MODEL, 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'].filter(Boolean);
  const tried = [];
  for (const model of models) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: STYLE + line.say }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
      }),
    }).catch(() => null);
    if (!r || !r.ok) { tried.push(model + ':' + (r ? r.status : 'net')); continue; }
    const j = await r.json();
    const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
    if (!part) { tried.push(model + ':' + (j.candidates?.[0]?.finishReason || 'no-audio')); continue; }
    const rate = +(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1] || 24000);
    res.setHeader('content-type', 'audio/wav');
    res.setHeader('cache-control', 'public, max-age=86400, s-maxage=31536000, immutable');
    return res.status(200).send(wav(Buffer.from(part.inlineData.data, 'base64'), rate));
  }
  res.setHeader('cache-control', 'no-store');
  return res.status(502).json({ error: 'tts unavailable', tried });
};

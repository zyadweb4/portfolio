// One voice for everything the guide says: the section lines (api/tts) and the chat replies (api/say).
// Set GEMINI_TTS_VOICE (and, if you like, GEMINI_TTS_STYLE) in Vercel to the exact voice and style
// you picked in Google AI Studio when you made the recorded voice-over, so both sound the same.
const crypto = require('crypto');

const VOICE = process.env.GEMINI_TTS_VOICE || 'Puck';
const STYLE = process.env.GEMINI_TTS_STYLE ||
  'Say this in a warm, friendly, confident young Egyptian man\'s voice, natural pace, like greeting a visitor to your own website: ';
// English: Puck too by default (closest in pitch to the recorded Arabic voice-over, so it sounds like the same
// person), with a plain English style; asking for an "Egyptian voice" on English text makes the model fail.
const VOICE_EN = process.env.GEMINI_TTS_VOICE_EN || VOICE;
const STYLE_EN = process.env.GEMINI_TTS_STYLE_EN ||
  'Read this aloud in a warm, friendly, confident young man\'s voice, at a natural pace, like welcoming a visitor to your own portfolio: ';
const isArabic = t => /[\u0600-\u06FF]/.test(t);

function wav(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

// text -> { wav } or { tried } when every model failed
async function speak(text, key) {
  const ar = isArabic(text), voice = ar ? VOICE : VOICE_EN, style = ar ? STYLE : STYLE_EN;
  const flash = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  // the flash model now and then ends with no audio ("OTHER"): give it a second and third try before the pro model
  const models = [flash, flash, flash, 'gemini-2.5-pro-preview-tts'];
  const tried = [], t0 = Date.now();
  for (const model of models) {
    if (Date.now() - t0 > 45000) break;   // stay inside the function's time limit
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      signal: AbortSignal.timeout(40000),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: style + text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
      }),
    }).catch(() => null);
    if (r && r.status === 429 && model === flash) { tried.push(model + ':429'); continue; }
    if (!r || !r.ok) { tried.push(model + ':' + (r ? r.status : 'net')); continue; }
    const j = await r.json();
    const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
    if (!part) { tried.push(model + ':' + (j.candidates?.[0]?.finishReason || 'no-audio')); continue; }
    const rate = +(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1] || 24000);
    return { wav: wav(Buffer.from(part.inlineData.data, 'base64'), rate) };
  }
  return { tried };
}

// Only replies the chat itself wrote can be spoken: api/chat signs each reply, api/say checks the signature.
const sign = (text, key) => crypto.createHmac('sha256', 'say:' + key).update(text).digest('base64url').slice(0, 32);

module.exports = { VOICE, speak, sign };

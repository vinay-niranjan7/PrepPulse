export const API_KEY_STORAGE = 'gemini_api_key';
export const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent';

export function getSavedApiKey() {
  try { return localStorage.getItem(API_KEY_STORAGE) || ''; } catch { return ''; }
}

export function saveApiKey(key) {
  try { localStorage.setItem(API_KEY_STORAGE, key); } catch { /* ignore */ }
}

export async function askGemini(prompt, apiKey) {
  const key = (apiKey || '').trim();
  if (!key) throw new Error('Add your Gemini API key first.');
  const res = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  let data = null;
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) {
    const geminiMessage = data?.error?.message || '';
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      throw new Error(geminiMessage || 'Invalid API key. Check the key from aistudio.google.com and try again.');
    }
    throw new Error(geminiMessage || `Gemini request failed (HTTP ${res.status}). Please try again.`);
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!text) throw new Error('Gemini returned an empty response. Please try again.');
  return text;
}

// Normalizes fetch/parse failures into a single user-facing message so every
// AI feature (quiz, explain, revision, study plan, syllabus) reports errors
// the same way.
export function describeAiError(err) {
  if (err instanceof TypeError) return 'Network error. Check your connection and try again.';
  if (err instanceof Error && err.message) return err.message;
  return 'Something went wrong. Please try again.';
}

export function cleanJson(text) {
  return String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
}

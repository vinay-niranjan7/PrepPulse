import { BookOpen, Key, Loader2, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { askGemini, describeAiError, getSavedApiKey, saveApiKey } from '@/lib/gemini';
import { useModalBehavior } from '@/lib/useModalBehavior';
import { MiniMarkdown } from '@/lib/miniMarkdown';

export default function ExplainModal({ goal, module, topic, subtopic, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const focus = subtopic?.title || topic.title;
  useEffect(() => setApiKey(getSavedApiKey()), []);
  useModalBehavior(onClose);
  async function explain() {
    if (!apiKey.trim()) return setError('Paste your Gemini API key.');
    setError(''); setLoading(true); saveApiKey(apiKey.trim());
    try {
      const text = await askGemini(`You are PrepPulse, an AI tutor. Explain "${focus}" for a student learning ${goal.label}. Context: Module ${module.title}, Topic ${topic.title}. Use simple language. Include: 1) simple explanation, 2) real-world analogy, 3) small example, 4) common mistake, 5) 3-line recap. Use Markdown.`, apiKey);
      setAnswer(text);
    } catch (e) { setError(describeAiError(e)); } finally { setLoading(false); }
  }
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-8 backdrop-blur-sm" onClick={onClose}><div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-ink-850 shadow-2xl" onClick={e => e.stopPropagation()}><div className="flex items-center justify-between border-b border-zinc-800/70 px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15"><BookOpen className="h-4 w-4 text-emerald-400" /></div><div><h3 className="text-sm font-bold text-white">AI Notes / Explain</h3><p className="text-[11px] text-zinc-500">{focus}</p></div></div><button onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-ink-700 hover:text-white"><X className="h-4 w-4" /></button></div><div className="max-h-[78vh] overflow-y-auto p-5">{!answer && <div className="space-y-4"><p className="rounded-xl border border-zinc-800 bg-ink-800/50 p-4 text-sm text-zinc-300">Get a beginner-friendly explanation, example, common mistake and quick recap for this concept.</p><label className="text-xs font-semibold uppercase tracking-wider text-zinc-400"><span className="flex items-center gap-1.5"><Key className="h-3.5 w-3.5" /> Gemini API Key</span><input value={apiKey} onChange={e => setApiKey(e.target.value)} type="password" className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-ink-800 px-3 py-2.5 text-sm text-white outline-none" placeholder="Paste your Gemini API key" /></label>{error && <p className="text-xs text-red-300">{error}</p>}<button onClick={explain} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-ink-950 hover:bg-emerald-400 disabled:opacity-60">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Explaining...</> : <><Sparkles className="h-4 w-4" /> Explain with AI</>}</button></div>} {answer && <div className="prose prose-invert max-w-none text-sm leading-7 text-zinc-300"><MiniMarkdown text={answer} /></div>}</div></div></div>;
}

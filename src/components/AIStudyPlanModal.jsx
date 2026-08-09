import { CalendarDays, Clock3, Key, Loader2, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { askGemini, cleanJson, describeAiError, getSavedApiKey, saveApiKey } from '@/lib/gemini';
import { useModalBehavior } from '@/lib/useModalBehavior';

export default function AIStudyPlanModal({ goal, done, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [days, setDays] = useState('14');
  const [hours, setHours] = useState('2');
  const [level, setLevel] = useState('Intermediate');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { setApiKey(getSavedApiKey()); }, []);
  useModalBehavior(onClose);

  const completed = goal.modules.flatMap((m) => m.topics.flatMap((t) => t.subtopics)).filter((s) => done[s.key]).length;
  const total = goal.modules.reduce((sum, m) => sum + m.topics.reduce((x, t) => x + t.subtopics.length, 0), 0);

  async function generate() {
    setError('');
    if (!apiKey.trim()) return setError('Paste your Gemini API key.');
    saveApiKey(apiKey.trim());
    // Number inputs don't enforce min/max on typed (vs. spinner) entry, so
    // clamp before this reaches the prompt or gets displayed back.
    const safeDays = Math.min(90, Math.max(1, Math.round(Number(days)) || 14));
    const safeHours = Math.min(12, Math.max(0.5, Number(hours) || 2));
    setLoading(true);
    try {
      const syllabus = goal.modules.map((m) => `${m.title}: ${m.topics.map((t) => `${t.title} (${t.subtopics.join ? t.subtopics.join(', ') : t.subtopics.map(s => s.title).join(', ')})`).join('; ')}`).join('\n');
      const prompt = `Create a realistic ${safeDays}-day study plan for a student learning "${goal.label}".\nDaily time: ${safeHours} hours. Level: ${level}.\nProgress: ${completed}/${total} subtopics complete.\nRoadmap:\n${syllabus}\nReturn only JSON: {"summary":"...","days":[{"day":1,"focus":"...","tasks":[{"title":"...","minutes":30,"type":"learn|quiz|review"}]}]}. Keep tasks practical and fit the daily time.`;
      const raw = cleanJson(await askGemini(prompt, apiKey));
      const parsed = JSON.parse(raw);
      if (!parsed.days?.length) throw new Error('Gemini returned an empty study plan.');
      setPlan(parsed);
      try { localStorage.setItem(`preppulse:study-plan:${goal.id}`, JSON.stringify({ ...parsed, generatedAt: new Date().toISOString() })); } catch { /* ignore */ }
    } catch (e) { setError(describeAiError(e)); }
    finally { setLoading(false); }
  }

  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-8 backdrop-blur-sm" onClick={onClose}>
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-ink-850 shadow-2xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between border-b border-zinc-800/70 px-5 py-4">
        <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15"><CalendarDays className="h-4 w-4 text-emerald-400" /></div><div><h3 className="text-sm font-bold text-white">AI Study Plan</h3><p className="text-[11px] text-zinc-500">Personalized for {goal.label}</p></div></div>
        <button onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-ink-700 hover:text-white"><X className="h-4 w-4" /></button>
      </div>
      <div className="max-h-[78vh] overflow-y-auto p-5">
        {!plan && <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs text-zinc-400">Days<input value={days} onChange={e => setDays(e.target.value)} type="number" min="1" max="90" className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-ink-800 px-3 py-2 text-sm text-white outline-none" /></label>
            <label className="text-xs text-zinc-400">Hours/day<input value={hours} onChange={e => setHours(e.target.value)} type="number" min="0.5" max="12" step="0.5" className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-ink-800 px-3 py-2 text-sm text-white outline-none" /></label>
            <label className="text-xs text-zinc-400">Level<select value={level} onChange={e => setLevel(e.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-ink-800 px-3 py-2 text-sm text-white outline-none"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
          </div>
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400"><span className="flex items-center gap-1.5"><Key className="h-3.5 w-3.5" /> Gemini API Key</span><input value={apiKey} onChange={e => setApiKey(e.target.value)} type="password" placeholder="Paste your Gemini API key" className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-ink-800 px-3 py-2.5 text-sm text-white outline-none" /></label>
          {error && <p className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-300">{error}</p>}
          <button disabled={loading} onClick={generate} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-ink-950 hover:bg-emerald-400 disabled:opacity-60">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Building your plan...</> : <><Sparkles className="h-4 w-4" /> Generate Study Plan</>}</button>
        </div>}
        {plan && <div className="space-y-4">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"><p className="text-sm font-semibold text-emerald-300">{plan.summary || 'Your personalized plan is ready.'}</p><p className="mt-1 text-xs text-zinc-500">{plan.days.length} days · {hours} hours/day · {completed}/{total} subtopics already complete</p></div>
          <div className="space-y-3">{plan.days.map((d) => <div key={d.day} className="rounded-xl border border-zinc-800 bg-ink-800/50 p-4"><div className="flex items-center justify-between"><h4 className="text-sm font-bold text-white">Day {d.day}</h4><span className="text-xs text-emerald-400">{d.focus}</span></div><div className="mt-3 space-y-2">{(d.tasks || []).map((task, i) => <div key={i} className="flex items-center justify-between rounded-lg bg-ink-900/50 px-3 py-2"><span className="text-xs text-zinc-300">{task.title}</span><span className="flex items-center gap-1 text-[11px] text-zinc-500"><Clock3 className="h-3 w-3" /> {task.minutes}m</span></div>)}</div></div>)}</div>
        </div>}
      </div>
    </div>
  </div>;
}

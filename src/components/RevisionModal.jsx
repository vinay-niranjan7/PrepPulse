import { Check, Key, Loader2, RotateCcw, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { askGemini, cleanJson, describeAiError, getSavedApiKey, saveApiKey } from '@/lib/gemini';
import { getTopicMastery, loadQuizResults, saveQuizResult } from '@/lib/quizResults';
import { useModalBehavior } from '@/lib/useModalBehavior';

// Gemini is asked to return moduleId/topicId/options/correctIndex for every
// question, but nothing stops it from occasionally dropping a field or
// returning fewer than 4 options. Validate before we let the quiz UI touch
// this shape, since `q.options.map(...)` on a malformed question would
// otherwise crash the modal.
function isValidRevisionQuestion(q) {
  return (
    q &&
    typeof q.question === 'string' &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((o) => typeof o === 'string') &&
    typeof q.correctIndex === 'number' &&
    q.correctIndex >= 0 &&
    q.correctIndex < q.options.length
  );
}

export default function RevisionModal({ goal, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('setup');
  const [error, setError] = useState('');
  const results = loadQuizResults().filter(r => r.goalId === goal.id || (!r.goalId && goal.modules.some(m => m.id === r.moduleId)));
  const weakTopics = useMemo(() => goal.modules.flatMap(m => m.topics.map(t => ({ module: m, topic: t, mastery: getTopicMastery(results, m.id, t.id) }))).filter(x => x.mastery.total > 0).sort((a,b) => a.mastery.pct - b.mastery.pct).slice(0, 3), [goal, results.length]);

  useEffect(() => setApiKey(getSavedApiKey()), []);
  useModalBehavior(onClose);
  async function start() {
    if (!apiKey.trim()) return setError('Paste your Gemini API key.');
    setError(''); setLoading(true); saveApiKey(apiKey.trim());
    try {
      const targets = weakTopics.length ? weakTopics : goal.modules.slice(0, 3).map(m => ({ module: m, topic: m.topics[0], mastery: { pct: 0 } }));
      const focus = targets.map(x => `${x.module.title} > ${x.topic.title} (${x.mastery.pct || 0}% mastery)`).join('\n');
      const raw = cleanJson(await askGemini(`Create a 5-question revision quiz for a student studying ${goal.label}. Prioritize these weakest areas:\n${focus}\nMix the topics. Return only JSON: {"questions":[{"moduleId":"...","topicId":"...","question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]} Each question must match one supplied moduleId/topicId exactly.` , apiKey));
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error('Could not parse the revision quiz from Gemini. Please try again.');
      }
      const valid = (Array.isArray(parsed?.questions) ? parsed.questions : [])
        .filter(isValidRevisionQuestion)
        .slice(0, 5);
      if (!valid.length) throw new Error('No usable revision questions were returned. Please try again.');
      setQuestions(valid); setAnswers([]); setCurrent(0); setPhase('quiz');
    } catch (e) { setError(describeAiError(e)); } finally { setLoading(false); }
  }
  function answer(index) {
    if (answers[current] !== undefined) return;
    const next = [...answers, index]; setAnswers(next);
    setTimeout(() => {
      if (current < questions.length - 1) setCurrent(current + 1);
      else {
        questions.forEach((q, i) => {
          const module = goal.modules.find(m => m.id === q.moduleId);
          const topic = module?.topics.find(t => t.id === q.topicId);
          saveQuizResult({ goalId: goal.id, moduleId: q.moduleId || module?.id, moduleTitle: module?.title, topicId: q.topicId || topic?.id, topicTitle: topic?.title, score: next[i] === q.correctIndex ? 1 : 0, total: 1 });
        });
        setPhase('done');
      }
    }, 500);
  }
  const score = questions.reduce((s,q,i) => s + (answers[i] === q.correctIndex ? 1 : 0), 0);
  const q = questions[current];
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-8 backdrop-blur-sm" onClick={onClose}><div className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-800 bg-ink-850 shadow-2xl" onClick={e => e.stopPropagation()}><div className="flex items-center justify-between border-b border-zinc-800/70 px-5 py-4"><div><h3 className="text-sm font-bold text-white">AI Revision Mode</h3><p className="text-[11px] text-zinc-500">{goal.label}</p></div><button onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-ink-700 hover:text-white"><X className="h-4 w-4" /></button></div><div className="p-5">{phase === 'setup' && <div className="space-y-4"><div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"><p className="text-sm font-semibold text-amber-300">{weakTopics.length ? `We found ${weakTopics.length} areas to revise.` : 'No quiz history yet.'}</p><p className="mt-1 text-xs text-zinc-500">{weakTopics.length ? weakTopics.map(x => `${x.topic.title} (${x.mastery.pct}%)`).join(' · ') : 'PrepPulse will create a mixed revision session from your first modules.'}</p></div><label className="text-xs font-semibold uppercase tracking-wider text-zinc-400"><span className="flex items-center gap-1.5"><Key className="h-3.5 w-3.5" /> Gemini API Key</span><input value={apiKey} onChange={e=>setApiKey(e.target.value)} type="password" className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-ink-800 px-3 py-2.5 text-sm text-white outline-none" placeholder="Paste your Gemini API key" /></label>{error && <p className="text-xs text-red-300">{error}</p>}<button disabled={loading} onClick={start} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-ink-950 hover:bg-emerald-400 disabled:opacity-60">{loading ? <><Loader2 className="h-4 w-4 animate-spin"/> Building revision...</> : <><RotateCcw className="h-4 w-4"/> Start Revision</>}</button></div>}
{phase === 'quiz' && q && <div><div className="mb-4 flex items-center justify-between text-xs text-zinc-500"><span>Question {current+1}/{questions.length}</span><span>{goal.modules.find(m=>m.id===q.moduleId)?.title}</span></div><div className="rounded-xl border border-zinc-800 bg-ink-800/50 p-4"><p className="text-base font-semibold leading-6 text-white">{q.question}</p><div className="mt-4 space-y-2">{q.options.map((option,i)=><button key={i} disabled={answers[current] !== undefined} onClick={()=>answer(i)} className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm transition-colors ${answers[current] === i ? (i===q.correctIndex ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' : 'border-red-500/40 bg-red-500/5 text-red-200') : 'border-zinc-700 bg-ink-900/30 text-zinc-300 hover:border-emerald-500/30'}`}><span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink-700 text-[11px] font-bold">{String.fromCharCode(65+i)}</span>{option}</button>)}</div></div></div>}
{phase === 'done' && <div className="py-8 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15"><Check className="h-7 w-7 text-emerald-400"/></div><h3 className="mt-4 text-xl font-bold text-white">Revision complete</h3><p className="mt-1 text-sm text-zinc-500">You scored {score}/{questions.length}.</p><p className="mt-4 text-xs text-zinc-600">Your results were added to this roadmap's analytics and will influence future quizzes.</p></div>}</div></div></div>;
}

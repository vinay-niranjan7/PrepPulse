import { AlertTriangle, ArrowRight, Check, Key, Loader2, RotateCcw, Sparkles, Trophy, X, Gauge } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { getTargetMastery, getDifficulty, saveQuizResult, loadQuizResults } from '@/lib/quizResults';
import { askGemini, cleanJson, describeAiError, getSavedApiKey, saveApiKey } from '@/lib/gemini';
import { useModalBehavior } from '@/lib/useModalBehavior';

function buildPrompt({ goalLabel, module, topic, subtopic, masteryPct, difficulty }) {
  const focus = subtopic ? subtopic.title : topic.title;
  const scopeLine = subtopic
    ? `Module: ${module.title}\nTopic: ${topic.title}\nSubtopic: ${subtopic.title}`
    : `Module: ${module.title}\nTopic: ${topic.title}`;

  return `You are generating a practice quiz for a student working toward: ${goalLabel}.
${scopeLine}
Student's current mastery of "${focus}": ${masteryPct}%
Target difficulty: ${difficulty}

Generate exactly 3 multiple-choice questions specifically about "${focus}" at ${difficulty} difficulty. Return only valid JSON with this structure: {"questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}`;
}

// After a quiz, suggest what to do next based on the actual score.
function buildRecommendation({ module, topic, subtopic, pct, done }) {
  const focusLabel = subtopic ? subtopic.title : topic.title;

  if (pct >= 70) {
    let next = null;
    if (subtopic) {
      const idx = topic.subtopics.findIndex((s) => s.id === subtopic.id);
      next = topic.subtopics.slice(idx + 1).find((s) => !done[s.key]) ?? null;
    } else {
      next = topic.subtopics.find((s) => !done[s.key]) ?? null;
    }
    return {
      headline: `Great job! You have strong mastery of ${focusLabel}.`,
      detail: next
        ? `Try the next subtopic: ${next.title}.`
        : 'You have covered every subtopic here — move on to the next topic in this module.',
      nextTarget: next ? { module, topic, subtopic: next } : null,
    };
  }

  return {
    headline: `Your performance suggests you need more practice with ${focusLabel}.`,
    detail: `Recommended next step: practice ${focusLabel} again before moving on.`,
    nextTarget: null,
  };
}

export default function QuizModal({ goalId, goalLabel, module, topic, subtopic, done, onClose, onOpenTarget }) {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [score, setScore] = useState(0);

  const mastery = getTargetMastery(loadQuizResults(), {
    moduleId: module.id,
    topicId: topic.id,
    subtopicId: subtopic?.id,
  });
  const difficulty = getDifficulty(mastery.pct);
  const focusLabel = subtopic ? subtopic.title : topic.title;

  // Load saved API key whenever the modal opens.
  useEffect(() => {
    setApiKey(getSavedApiKey());
  }, []);

  useModalBehavior(onClose);

  async function handleGenerate() {
    setError('');
    const key = apiKey.trim();

    if (!key) {
      setError('Paste your free Gemini API key from aistudio.google.com to generate a quiz');
      return;
    }

    saveApiKey(key);

    setPhase('loading');
    setQuestions([]);
    setCurrent(0);
    setAnswers([]);
    setScore(0);

    try {
      const rawText = await askGemini(
        buildPrompt({ goalLabel, module, topic, subtopic, masteryPct: mastery.pct, difficulty }),
        key,
      );

      let parsed;
      try {
        parsed = JSON.parse(cleanJson(rawText));
      } catch {
        throw new Error('Could not parse the quiz from Gemini. Please try again.');
      }

      const qs = parsed?.questions;
      if (!Array.isArray(qs) || qs.length === 0) {
        throw new Error('No questions were returned. Please try again.');
      }

      const valid = qs
        .filter(
          (q) =>
            q &&
            typeof q.question === 'string' &&
            Array.isArray(q.options) &&
            q.options.length === 4 &&
            typeof q.correctIndex === 'number' &&
            typeof q.explanation === 'string',
        )
        .slice(0, 3)
        .map((q) => ({
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        }));

      if (valid.length === 0) {
        throw new Error('The quiz format was invalid. Please try again.');
      }

      setQuestions(valid);
      setPhase('quiz');
    } catch (err) {
      setError(describeAiError(err));
      setPhase('idle');
    }
  }

  function handleAnswer(optionIndex) {
    if (answers[current] !== undefined) return; // already answered
    const q = questions[current];
    const isCorrect = optionIndex === q.correctIndex;
    if (isCorrect) setScore((s) => s + 1);
    setAnswers((prev) => [...prev, optionIndex]);
  }

  function handleNext() {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      const finalScore = answers.filter((a, i) => a === questions[i].correctIndex).length;
      setScore(finalScore);
      saveQuizResult({
        goalId,
        moduleId: module.id,
        moduleTitle: module.title,
        topicId: topic.id,
        topicTitle: topic.title,
        subtopicId: subtopic?.id,
        subtopicTitle: subtopic?.title,
        score: finalScore,
        total: questions.length,
      });
      setPhase('done');
    }
  }

  function handleRestart() {
    setPhase('idle');
    setQuestions([]);
    setCurrent(0);
    setAnswers([]);
    setScore(0);
    setError('');
  }

  const answered = answers[current] !== undefined;
  const q = questions[current];
  const finalPct = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const recommendation =
    phase === 'done' ? buildRecommendation({ module, topic, subtopic, pct: finalPct, done }) : null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-6 backdrop-blur-sm sm:pt-10"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-ink-850 shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15">
              <Sparkles className="h-4.5 w-4.5 text-emerald-400" />
            </div>
            <div className="min-w-0 leading-tight">
              <h3 className="text-sm font-bold text-white">AI Quiz Generator</h3>
              <p className="truncate text-[11px] text-zinc-500">
                {module.title} › {topic.title}
                {subtopic ? ` › ${subtopic.title}` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-ink-700 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5">
          {phase === 'idle' && (
            <div className="animate-fade-in space-y-4">
              <div className="rounded-xl border border-zinc-800/70 bg-ink-800/50 p-4">
                <p className="text-sm text-zinc-300">
                  Generate a 3-question practice quiz on{' '}
                  <span className="font-semibold text-emerald-300">{focusLabel}</span> using Google's
                  Gemini AI. Your key stays in your browser.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700/70 bg-ink-800/70 px-2.5 py-1 font-medium text-zinc-400">
                    <Gauge className="h-3 w-3" /> Mastery: {mastery.pct}%
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-300">
                    Difficulty: {difficulty}
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Key className="h-3.5 w-3.5" /> Gemini API Key
                </label>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Paste your Gemini API key..."
                  className="w-full rounded-xl border border-zinc-700/70 bg-ink-800/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  readOnly={false}
                  disabled={false}
                />
                <div className="mt-2 flex items-center justify-between">
                  <button
                    onClick={() => setShowKey((s) => !s)}
                    className="text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-300"
                  >
                    {showKey ? 'Hide key' : 'Show key'}
                  </button>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                  >
                    Get a free key →
                  </a>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 animate-fade-in">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <p className="text-sm text-amber-200">{error}</p>
                </div>
              )}
            </div>
          )}

          {phase === 'loading' && (
            <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
              <Loader2 className="h-9 w-9 animate-spin text-emerald-400" />
              <p className="mt-4 text-sm font-medium text-zinc-300">Generating your quiz...</p>
              <p className="mt-1 text-xs text-zinc-500">
                Gemini is writing 3 {difficulty.toLowerCase()} questions on {focusLabel}
              </p>
            </div>
          )}

          {phase === 'quiz' && q && (
            <div className="animate-fade-in space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Question {current + 1} of {questions.length}
                </span>
                <div className="flex gap-1.5">
                  {questions.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-6 rounded-full transition-colors ${
                        i < current
                          ? 'bg-emerald-500'
                          : i === current
                          ? 'bg-emerald-400'
                          : 'bg-ink-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h4 className="text-base font-semibold leading-snug text-white">{q.question}</h4>

              <div className="space-y-2.5">
                {q.options.map((opt, i) => {
                  const selected = answers[current] === i;
                  const isCorrect = q.correctIndex === i;
                  let cls =
                    'border-zinc-800/70 bg-ink-800/50 text-zinc-200 hover:border-zinc-600 hover:bg-ink-700/60';
                  if (answered) {
                    if (isCorrect) {
                      cls = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-100';
                    } else if (selected) {
                      cls = 'border-rose-500/50 bg-rose-500/10 text-rose-100';
                    } else {
                      cls = 'border-zinc-800/70 bg-ink-800/40 text-zinc-500';
                    }
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => handleAnswer(i)}
                      disabled={answered}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all duration-200 ${cls} ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                          answered && isCorrect
                            ? 'border-emerald-500 bg-emerald-500 text-ink-950'
                            : answered && selected
                            ? 'border-rose-500 bg-rose-500 text-white'
                            : 'border-zinc-600 text-zinc-400'
                        }`}
                      >
                        {answered && isCorrect ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        ) : answered && selected ? (
                          <X className="h-3.5 w-3.5" strokeWidth={3} />
                        ) : (
                          String.fromCharCode(65 + i)
                        )}
                      </span>
                      <span className="font-medium">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="animate-fade-in rounded-xl border border-zinc-800/70 bg-ink-800/50 p-3.5">
                  <p
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      answers[current] === q.correctIndex ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {answers[current] === q.correctIndex ? 'Correct!' : 'Not quite'}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-300">{q.explanation}</p>
                </div>
              )}
            </div>
          )}

          {phase === 'done' && (
            <div className="animate-fade-in">
              <div className="flex flex-col items-center justify-center py-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15">
                  <Trophy className="h-8 w-8 text-emerald-400" />
                </div>
                <p className="mt-4 text-sm font-medium text-zinc-400">Quiz complete</p>
                <p className="mt-1 text-4xl font-bold text-white">
                  {score}
                  <span className="text-2xl text-zinc-500">/{questions.length}</span>
                </p>
                <p className="mt-2 text-sm text-emerald-300">
                  Concept mastery: {finalPct}%
                </p>
              </div>

              {recommendation && (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                    <Sparkles className="h-3.5 w-3.5" /> AI Recommendation
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-zinc-200">{recommendation.headline}</p>
                  <p className="mt-1 text-xs text-zinc-400">{recommendation.detail}</p>

                  {recommendation.nextTarget && (
                    <button
                      onClick={() => onOpenTarget?.(recommendation.nextTarget)}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                    >
                      Practice: {recommendation.nextTarget.subtopic.title}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800/70 px-5 py-4">
          {phase === 'idle' && (
            <button
              onClick={handleGenerate}
              disabled={phase === 'loading'}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-ink-950 transition-all hover:from-emerald-400 hover:to-emerald-300 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              Generate Quiz
            </button>
          )}

          {phase === 'quiz' && (
            <button
              onClick={handleNext}
              disabled={!answered}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-ink-950 transition-all hover:from-emerald-400 hover:to-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {current < questions.length - 1 ? (
                <>
                  Next Question <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                'See Results'
              )}
            </button>
          )}

          {phase === 'done' && (
            <div className="flex gap-2.5">
              <button
                onClick={handleRestart}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-700/70 bg-ink-800/60 px-4 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:bg-ink-700/70"
              >
                <RotateCcw className="h-4 w-4" />
                Practice Again
              </button>
              <button
                onClick={onClose}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-ink-950 transition-all hover:from-emerald-400 hover:to-emerald-300"
              >
                Done
              </button>
            </div>
          )}

          {(phase === 'loading' || phase === 'quiz' || phase === 'done') && phase !== 'quiz' && (
            <button
              onClick={onClose}
              className="mt-2 w-full text-center text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-300"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

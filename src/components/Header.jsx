import { Brain, ChevronDown, Flame, Target, Upload, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getStreak, ACTIVITY_EVENT } from '@/lib/streak';

function LearningGoalDropdown({ goalId, goals, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = goals.find((g) => g.id === goalId);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="group flex items-center gap-2 rounded-xl border border-zinc-700/70 bg-ink-800/80 px-3 py-2 text-sm font-medium text-zinc-200 transition-all hover:border-emerald-500/50 hover:bg-ink-700/80"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Target className="h-4 w-4 text-emerald-400" />
        <span className="hidden sm:inline">{current?.label ?? 'Learning Goals'}</span>
        <span className="sm:hidden">Goals</span>
        <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 origin-top-right animate-scale-in overflow-hidden rounded-xl border border-zinc-700/70 bg-ink-800/95 p-1.5 shadow-2xl backdrop-blur-xl">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Learning Goals
          </p>
          {goals.map((g) => {
            const active = g.id === goalId;
            return (
              <button
                key={g.id}
                onClick={() => {
                  onChange(g.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-zinc-300 hover:bg-ink-700/80 hover:text-white'
                }`}
              >
                <span className="font-medium">{g.label}</span>
                {active && <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(16,185,129,0.6)]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CustomRoadmapDropdown({ goalId, customGoals, onChange, onCreateRoadmap }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="group flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-300 transition-all hover:border-emerald-500/45 hover:bg-emerald-500/15"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Sparkles className="h-4 w-4" />
        <span className="hidden sm:inline">Your Custom Roadmaps</span>
        <span className="sm:hidden">Custom</span>
        <ChevronDown className={`h-4 w-4 text-emerald-400/70 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 origin-top-right animate-scale-in overflow-hidden rounded-xl border border-zinc-700/70 bg-ink-800/95 p-1.5 shadow-2xl backdrop-blur-xl">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Your Custom Roadmaps
          </p>

          {customGoals.length === 0 ? (
            <p className="px-3 py-3 text-xs leading-relaxed text-zinc-500">
              No custom roadmaps yet. Create one from your syllabus.
            </p>
          ) : (
            customGoals.map((g) => {
              const active = g.id === goalId;
              return (
                <button
                  key={g.id}
                  onClick={() => {
                    onChange(g.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-emerald-500/10 text-emerald-300'
                      : 'text-zinc-300 hover:bg-ink-700/80 hover:text-white'
                  }`}
                >
                  <span className="min-w-0 font-medium leading-5">{g.label}</span>
                  {active && <span className="ml-3 h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(16,185,129,0.6)]" />}
                </button>
              );
            })
          )}

          <div className="my-1.5 border-t border-zinc-700/60" />
          <button
            onClick={() => {
              setOpen(false);
              onCreateRoadmap();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/10 hover:text-emerald-200"
          >
            <Upload className="h-4 w-4" />
            Build with Syllabus
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header({ goalId, goals, customGoals, onGoalChange, onCreateRoadmap }) {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const update = () => setStreak(getStreak());
    update();
    window.addEventListener(ACTIVITY_EVENT, update);
    window.addEventListener('preppulse:quiz-result', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(ACTIVITY_EVENT, update);
      window.removeEventListener('preppulse:quiz-result', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/60 glass">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/20">
            <Brain className="h-5.5 w-5.5 text-ink-950" strokeWidth={2.5} />
            <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
          </div>
          <div className="leading-tight">
            <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
              Prep<span className="text-gradient-emerald">Pulse</span>
            </h1>
            <p className="hidden text-[11px] font-medium text-zinc-500 sm:block">AI Learning Companion</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2">
            <Flame className="h-4 w-4 text-amber-400" fill="currentColor" />
            <span className="text-sm font-semibold text-amber-300">{streak}</span>
            <span className="hidden text-xs font-medium text-amber-400/70 sm:inline">{streak === 1 ? 'Day' : 'Days'}</span>
          </div>

          <CustomRoadmapDropdown
            goalId={goalId}
            customGoals={customGoals}
            onChange={onGoalChange}
            onCreateRoadmap={onCreateRoadmap}
          />

          <LearningGoalDropdown goalId={goalId} goals={goals} onChange={onGoalChange} />
        </div>
      </div>
    </header>
  );
}

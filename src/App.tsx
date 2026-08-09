import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import Roadmap from '@/components/Roadmap';
import Analytics from '@/components/Analytics';
import ProgressBar from '@/components/ProgressBar';
import SyllabusModal from '@/components/SyllabusModal';
import AIStudyPlanModal from '@/components/AIStudyPlanModal';
import RevisionModal from '@/components/RevisionModal';
import { GOALS, getAllSubtopicKeys, getGoal } from '@/data/roadmap';
import { recordActivity } from '@/lib/streak';

type CustomGoal = ReturnType<typeof getGoal>;
type GoalModule = CustomGoal['modules'][number];
type GoalTopic = GoalModule['topics'][number];
type GoalSubtopic = GoalTopic['subtopics'][number];

type AppState = {
  goalId: string;
  done: Record<string, boolean>;
  customGoals: CustomGoal[];
};

const DEFAULT_STATE: AppState = { goalId: 'java-backend', done: {}, customGoals: [] };
const STORAGE_KEY = 'preppulse:v1';

function loadState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      goalId: parsed.goalId ?? DEFAULT_STATE.goalId,
      done: parsed.done ?? {},
      customGoals: Array.isArray(parsed.customGoals) ? parsed.customGoals : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function App() {
  const [state, setState] = useState<AppState>(loadState);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [showStudyPlan, setShowStudyPlan] = useState(false);
  const [showRevision, setShowRevision] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota / private-mode errors */
    }
  }, [state]);

  const { goalId, done, customGoals } = state;
  const goal = getGoal(goalId, customGoals);

  function handleGoalChange(nextGoalId: string) {
    setState((prev) => ({ ...prev, goalId: nextGoalId }));
  }

  function handleCreateCustomGoal(newGoal: CustomGoal) {
    setState((prev) => ({
      ...prev,
      customGoals: [...prev.customGoals, newGoal],
      goalId: newGoal.id,
    }));
    setShowSyllabusModal(false);
    // Return to the top so the newly generated roadmap is immediately visible.
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  function handleToggle(subtopicKey: string) {
    setState((prev) => {
      const nextDone = !prev.done[subtopicKey];
      if (nextDone) recordActivity();
      return { ...prev, done: { ...prev.done, [subtopicKey]: nextDone } };
    });
  }

  const allKeys = useMemo(() => getAllSubtopicKeys(goalId, customGoals) /* built-ins + custom */, [goalId, customGoals]);
  const activeKeys = useMemo(
    () =>
      goal.modules.flatMap((m: GoalModule) =>
        m.topics.flatMap((t: GoalTopic) => t.subtopics.map((s: GoalSubtopic) => s.key)),
      ),
    [goal],
  );
  const progressKeys = goal.custom ? activeKeys : allKeys;

  const overallPct = useMemo(() => {
    if (!progressKeys.length) return 0;
    const completed = progressKeys.filter((id: string) => done[id]).length;
    return Math.round((completed / progressKeys.length) * 100);
  }, [progressKeys, done]);

  const totalSubtopics = progressKeys.length;
  const completedSubtopics = progressKeys.filter((id: string) => done[id]).length;

  return (
    <div className="min-h-screen bg-ink-950">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-emerald-600/5 blur-[100px]" />
      </div>

      <div className="relative">
        <Header
          goalId={goalId}
          goals={GOALS}
          customGoals={customGoals}
          onGoalChange={handleGoalChange}
          onCreateRoadmap={() => setShowSyllabusModal(true)}
        />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <section className="mb-7 animate-fade-in-up">
            <div className="overflow-hidden rounded-2xl border border-zinc-800/70 bg-ink-850/60 p-5 sm:p-6">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    {goal.custom ? 'AI Generated Goal' : 'Active Goal'}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">{goal.label}</h2>
                  <p className="mt-1.5 text-sm text-zinc-500">
                    {completedSubtopics} of {totalSubtopics} subtopics complete · keep the pulse going
                  </p>
                </div>
                <div className="md:w-72"><ProgressBar value={overallPct} size="lg" /></div>
              </div>
            </div>
          </section>

          <div className="grid gap-7 lg:grid-cols-[1fr_360px] lg:gap-8">
            <div className="min-w-0"><Roadmap goal={goal} done={done} onToggle={handleToggle} /></div>
            <div className="lg:sticky lg:top-20 lg:self-start"><Analytics
                overallPct={overallPct}
                goal={goal}
                onStudyPlan={() => setShowStudyPlan(true)}
                onRevision={() => setShowRevision(true)}
              /></div>
          </div>

          <footer className="mt-10 border-t border-zinc-800/60 pt-5 text-center text-xs text-zinc-600">
            PrepPulse · AI-powered adaptive learning roadmaps
          </footer>
        </main>
      </div>

      {showSyllabusModal && (
        <SyllabusModal
          onClose={() => setShowSyllabusModal(false)}
          onCreate={handleCreateCustomGoal}
        />
      )}

      {showStudyPlan && (
        <AIStudyPlanModal goal={goal} done={done} onClose={() => setShowStudyPlan(false)} />
      )}

      {showRevision && (
        <RevisionModal goal={goal} onClose={() => setShowRevision(false)} />
      )}
    </div>
  );
}

export default App;

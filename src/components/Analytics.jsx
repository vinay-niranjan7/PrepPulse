import { AlertCircle, Award, CalendarDays, Flame, History, RotateCcw, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  loadQuizResults,
  getWeakestTopic,
  formatRelativeDate,
} from '@/lib/quizResults';
import { getStreak, ACTIVITY_EVENT } from '@/lib/streak';

function StatCard({ icon: Icon, label, value, sub, accent, progress, delay }) {
  const width = Math.min(100, Math.max(0, progress ?? 0));

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-zinc-800/70 bg-ink-850/60 p-4 transition-all duration-300 hover:border-zinc-700/80 hover:shadow-xl hover:shadow-black/20 animate-fade-in-up sm:p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-20"
        style={{ background: accent }}
      />

      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 sm:text-xs">
          {label}
        </span>

        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700/60 sm:h-9 sm:w-9 sm:rounded-xl"
          style={{ background: `${accent}1a` }}
        >
          <Icon className="h-4 w-4" style={{ color: accent }} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {value}
        </span>

        {sub && (
          <span className="whitespace-nowrap text-xs font-medium text-zinc-500 sm:text-sm">
            {sub}
          </span>
        )}
      </div>

      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-ink-700/70">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${width}%`, background: accent }}
        />
      </div>
    </div>
  );
}

function MasteryCard({ mastery, topicStats, delay }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-zinc-800/70 bg-ink-850/60 p-4 transition-all duration-300 hover:border-zinc-700/80 animate-fade-in-up sm:p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Concept Mastery
          </span>

          <p className="mt-1 text-xs text-zinc-600">
            Based on your AI quiz performance
          </p>
        </div>

        <div className="relative h-12 w-12 shrink-0 sm:h-14 sm:w-14">
          <svg
            className="h-12 w-12 -rotate-90 sm:h-14 sm:w-14"
            viewBox="0 0 36 36"
          >
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-ink-700"
            />

            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${mastery}, 100`}
              className="text-emerald-400 transition-all duration-700"
            />
          </svg>

          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
            {mastery}%
          </span>
        </div>
      </div>

      {topicStats.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {topicStats.slice(0, 6).map((topic) => (
            <div
              key={`${topic.moduleId}::${topic.topicId}`}
              className="min-w-0"
            >
              <div className="mb-1.5 flex min-w-0 items-center justify-between gap-3 text-xs">
                <span className="min-w-0 flex-1 truncate font-medium text-zinc-300">
                  {topic.topicTitle}
                </span>

                <span className="shrink-0 font-semibold text-emerald-400">
                  {topic.pct}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-700 ease-out"
                  style={{ width: `${topic.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-800 px-4 py-6 text-center">
          <Target className="mx-auto h-5 w-5 text-zinc-600" />

          <p className="mt-2 text-xs text-zinc-600">
            Complete an AI quiz to start tracking concept mastery.
          </p>
        </div>
      )}
    </div>
  );
}

function WeakTopicInsight({ weakestTopic, delay }) {
  if (!weakestTopic) return null;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-4 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10">
          <AlertCircle className="h-4 w-4 text-amber-400" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            <Sparkles className="h-3 w-3" />
            AI Learning Insight
          </p>

          <p className="mt-1 text-sm font-medium text-zinc-200">
            Your weakest topic is {weakestTopic.topicTitle} — {weakestTopic.pct}%.
          </p>

          <p className="mt-0.5 text-xs text-zinc-500">
            Recommended: practice {weakestTopic.topicTitle} before moving to the next module.
          </p>
        </div>
      </div>
    </div>
  );
}

function QuizHistory({ results, delay }) {
  const recent = useMemo(
    () =>
      [...results]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 6),
    [results]
  );

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-zinc-800/70 bg-ink-850/60 p-4 animate-fade-in-up sm:p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-3 flex items-center gap-2">
        <History className="h-4 w-4 text-zinc-500" />

        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Quiz History
        </span>
      </div>

      {recent.length > 0 ? (
        <div className="space-y-2">
          {recent.map((r, i) => {
            const label =
              r.subtopicTitle ||
              r.topicTitle ||
              r.moduleTitle ||
              r.moduleId;

            const context =
              r.topicTitle && r.subtopicTitle
                ? r.topicTitle
                : r.moduleTitle;

            return (
              <div
                key={`${r.date}-${i}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/60 bg-ink-800/40 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-200">
                    {label}
                  </p>

                  {context && (
                    <p className="truncate text-[11px] text-zinc-600">
                      {context}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="text-xs font-bold text-emerald-400">
                    {r.score}/{r.total}
                  </span>

                  <span className="text-[11px] text-zinc-600">
                    {formatRelativeDate(r.date)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-800 px-4 py-5 text-center">
          <p className="text-[11px] text-zinc-600">
            Your quiz attempts will show up here.
          </p>
        </div>
      )}
    </div>
  );
}

function GamificationCard({ analytics, overallPct }) {
  const badges = [
    { id: 'first-quiz', label: 'First Quiz', unlocked: analytics.questionsSolved >= 3 },
    { id: 'ten', label: '10 Questions', unlocked: analytics.questionsSolved >= 10 },
    { id: 'fifty', label: '50 Questions', unlocked: analytics.questionsSolved >= 50 },
    { id: 'mastered', label: 'Topic Mastered', unlocked: analytics.topicStats.some(t => t.pct >= 90) },
    { id: 'half', label: '50% Roadmap', unlocked: overallPct >= 50 },
    { id: 'complete', label: 'Roadmap Complete', unlocked: overallPct === 100 },
  ];
  const xp = analytics.questionsSolved * 10 + analytics.correctAnswers * 15 + Math.round(overallPct * 2);
  return <div className="rounded-2xl border border-zinc-800/70 bg-ink-850/60 p-4 animate-fade-in-up sm:p-5">
    <div className="flex items-center justify-between"><div><span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Achievements</span><p className="mt-1 text-xs text-zinc-600">Earned for this roadmap only</p></div><div className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/5 px-2.5 py-1 text-xs font-bold text-amber-300"><Award className="h-3.5 w-3.5"/> {xp} XP</div></div>
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{badges.map(b => <div key={b.id} className={`rounded-xl border px-3 py-2.5 ${b.unlocked ? 'border-amber-500/20 bg-amber-500/5' : 'border-zinc-800 bg-ink-800/30 opacity-50'}`}><div className="flex items-center gap-2"><Award className={`h-4 w-4 ${b.unlocked ? 'text-amber-400' : 'text-zinc-600'}`}/><span className="text-[11px] font-semibold text-zinc-300">{b.label}</span></div><p className="mt-1 text-[10px] text-zinc-600">{b.unlocked ? 'Unlocked' : 'Locked'}</p></div>)}</div>
  </div>;
}

export default function Analytics({ overallPct, goal, onStudyPlan, onRevision }) {
  const goalId = goal.id;
  const [results, setResults] = useState([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const update = () => {
      setResults(loadQuizResults().filter((r) => r.goalId === goalId || (!r.goalId && goal.modules.some((m) => m.id === r.moduleId))));
      setStreak(getStreak());
    };

    update();

    window.addEventListener('storage', update);
    window.addEventListener('preppulse:quiz-result', update);
    window.addEventListener(ACTIVITY_EVENT, update);

    return () => {
      window.removeEventListener('storage', update);
      window.removeEventListener('preppulse:quiz-result', update);
      window.removeEventListener(ACTIVITY_EVENT, update);
    };
  }, [goalId, goal]);

  const analytics = useMemo(() => {
    const questionsSolved = results.reduce(
      (sum, result) => sum + (Number(result.total) || 0),
      0
    );

    const correctAnswers = results.reduce(
      (sum, result) => sum + (Number(result.score) || 0),
      0
    );

    const topicMap = new Map();

    for (const r of results) {
      if (!r.topicId) continue;

      const key = `${r.moduleId}::${r.topicId}`;

      const existing = topicMap.get(key) ?? {
        moduleId: r.moduleId,
        topicId: r.topicId,
        topicTitle: r.topicTitle || r.topicId,
        score: 0,
        total: 0,
      };

      existing.score += Number(r.score) || 0;
      existing.total += Number(r.total) || 0;

      topicMap.set(key, existing);
    }

    const topicStats = [...topicMap.values()]
      .map((t) => ({
        ...t,
        pct:
          t.total > 0
            ? Math.round((t.score / t.total) * 100)
            : 0,
      }))
      .sort((a, b) => b.pct - a.pct);

    const topicTotal = topicStats.reduce(
      (sum, t) => sum + t.total,
      0
    );

    const topicCorrect = topicStats.reduce(
      (sum, t) => sum + t.score,
      0
    );

    const mastery =
      topicTotal > 0
        ? Math.round((topicCorrect / topicTotal) * 100)
        : questionsSolved > 0
          ? Math.round((correctAnswers / questionsSolved) * 100)
          : 0;

    const weakestTopic = getWeakestTopic(results);

    return {
      questionsSolved,
      correctAnswers,
      mastery,
      topicStats,
      weakestTopic,
    };
  }, [results]);

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          Analytics
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Your learning pulse at a glance · {goalId === 'java-backend' ? 'Java Backend Developer' : goalId === 'dsa' ? 'Data Structures & Algorithms' : 'Custom roadmap'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={onStudyPlan} className="flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10"><CalendarDays className="h-3.5 w-3.5"/> AI Study Plan</button>
          <button onClick={onRevision} className="flex items-center gap-1.5 rounded-lg border border-violet-500/25 bg-violet-500/5 px-3 py-2 text-xs font-semibold text-violet-300 hover:bg-violet-500/10"><RotateCcw className="h-3.5 w-3.5"/> Revision Mode</button>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={Target}
          label="Questions Solved"
          value={analytics.questionsSolved}
          sub="questions"
          accent="#10b981"
          progress={analytics.questionsSolved > 0 ? 100 : 0}
          delay={0}
        />

        <StatCard
          icon={Flame}
          label="Learning Streak"
          value={streak}
          sub={streak === 1 ? 'day' : 'days'}
          accent="#f59e0b"
          progress={streak > 0 ? 100 : 0}
          delay={160}
        />

        {/* Full-width mastery card */}
        <div className="col-span-2">
          <MasteryCard
            mastery={analytics.mastery}
            topicStats={analytics.topicStats}
            delay={80}
          />
        </div>
      </div>

      <div className="mt-4 space-y-4">
        <WeakTopicInsight
          weakestTopic={analytics.weakestTopic}
          delay={200}
        />

        <div
          className="flex items-center gap-3 rounded-2xl border border-zinc-800/70 bg-ink-850/60 px-4 py-4 animate-fade-in-up sm:px-5"
          style={{ animationDelay: '240ms' }}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-zinc-200">
              Roadmap completion
            </p>

            <p className="text-xs text-zinc-500">
              Across all modules in your current goal
            </p>
          </div>

          <span className="shrink-0 text-xl font-bold text-emerald-400 sm:text-2xl">
            {overallPct}%
          </span>
        </div>

        <GamificationCard analytics={analytics} overallPct={overallPct} />

        <QuizHistory
          results={results}
          delay={280}
        />
      </div>
    </section>
  );
}
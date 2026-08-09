import { useEffect, useState } from 'react';
import ModuleCard from '@/components/ModuleCard';
import QuizModal from '@/components/QuizModal';
import ExplainModal from '@/components/ExplainModal';

export default function Roadmap({ goal, done, onToggle }) {
  const [expandedModules, setExpandedModules] = useState(() => new Set(goal.modules[0]?.id ? [goal.modules[0].id] : []));
  const [quizTarget, setQuizTarget] = useState(null);
  const [explainTarget, setExplainTarget] = useState(null);

  // Reset the roadmap expansion when switching between built-in and custom goals.
  // Without this, the component keeps the previous goal's module IDs and the
  // newly generated roadmap can appear collapsed/empty after creation.
  useEffect(() => {
    setExpandedModules(new Set(goal.modules[0]?.id ? [goal.modules[0].id] : []));
    setQuizTarget(null);
    setExplainTarget(null);
  }, [goal.id]);

  function toggleModule(id) {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // target: { module, topic, subtopic? }
  function openQuiz(target) { setQuizTarget(target); }

  function openExplain(target) { setExplainTarget(target); }

  return (
    <section className="animate-fade-in-up">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Your Roadmap
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            {goal.label} · {goal.modules.length} modules · tap a module to expand
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {goal.modules.map((module, i) => (
          <ModuleCard
            key={module.id}
            module={module}
            index={i}
            done={done}
            onToggle={onToggle}
            expanded={expandedModules.has(module.id)}
            onToggleExpand={() => toggleModule(module.id)}
            onPracticeQuiz={openQuiz}
            onExplain={openExplain}
          />
        ))}
      </div>

      {explainTarget && (
        <ExplainModal goal={goal} module={explainTarget.module} topic={explainTarget.topic} subtopic={explainTarget.subtopic} onClose={() => setExplainTarget(null)} />
      )}

      {quizTarget && (
        <QuizModal
          key={`${quizTarget.module.id}::${quizTarget.topic.id}::${quizTarget.subtopic?.id ?? 'topic'}`}
          goalId={goal.id}
          goalLabel={goal.label}
          module={quizTarget.module}
          topic={quizTarget.topic}
          subtopic={quizTarget.subtopic}
          done={done}
          onClose={() => setQuizTarget(null)}
          onOpenTarget={openQuiz}
        />
      )}
    </section>
  );
}

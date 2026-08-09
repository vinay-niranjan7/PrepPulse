import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';
import TopicRow from '@/components/TopicRow';
import { getModuleSubtopicKeys } from '@/data/roadmap';

export default function ModuleCard({ module, index, done, onToggle, expanded, onToggleExpand, onPracticeQuiz, onExplain }) {
  const [expandedTopics, setExpandedTopics] = useState(() => new Set());

  const subtopicKeys = getModuleSubtopicKeys(module);
  const total = subtopicKeys.length;
  const completed = subtopicKeys.filter((k) => done[k]).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const isComplete = total > 0 && completed === total;
  const isOpen = expanded;

  function toggleTopic(topicId) {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  }

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-ink-850/60 transition-all duration-300 ${
        isComplete
          ? 'border-emerald-500/40 glow-emerald'
          : isOpen
          ? 'border-zinc-700/80 shadow-xl shadow-black/20'
          : 'border-zinc-800/70 hover:border-zinc-700/80'
      }`}
    >
      {/* Accent line */}
      <div
        className={`absolute inset-x-0 top-0 h-0.5 transition-opacity duration-300 ${
          isComplete ? 'opacity-100' : 'opacity-0'
        } bg-gradient-to-r from-emerald-400 to-emerald-600`}
      />

      <button
        onClick={onToggleExpand}
        className="flex w-full items-center gap-4 px-5 py-4 text-left"
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-all duration-300 ${
            isComplete
              ? 'bg-emerald-500 text-ink-950'
              : 'bg-ink-700/80 text-zinc-400 group-hover:text-emerald-300'
          }`}
        >
          {isComplete ? <Check className="h-5 w-5" strokeWidth={3} /> : String(index + 1).padStart(2, '0')}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold text-white">{module.title}</h3>
            {isComplete && (
              <span className="hidden shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300 sm:inline">
                Complete
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-zinc-500">
            {module.description} · {module.topics.length} topics
          </p>
        </div>

        <div className="hidden w-32 shrink-0 sm:block">
          <ProgressBar value={pct} showLabel={false} size="sm" />
        </div>
        <span className="shrink-0 text-xs font-medium text-zinc-400">
          {completed}/{total}
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expandable topics */}
      <div
        className={`grid transition-all duration-300 ease-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 border-t border-zinc-800/60 px-5 py-4">
            {module.topics.map((topic) => (
              <TopicRow
                key={topic.id}
                module={module}
                topic={topic}
                done={done}
                onToggle={onToggle}
                expanded={expandedTopics.has(topic.id)}
                onToggleExpand={() => toggleTopic(topic.id)}
                onPracticeQuiz={onPracticeQuiz}
                onExplain={onExplain}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

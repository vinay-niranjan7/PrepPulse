import { BookOpen, Check, ChevronDown, Sparkles } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';

export default function TopicRow({
  module,
  topic,
  done,
  onToggle,
  expanded,
  onToggleExpand,
  onPracticeQuiz,
  onExplain,
}) {
  const total = topic.subtopics.length;
  const completed = topic.subtopics.filter((s) => done[s.key]).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const isComplete = total > 0 && completed === total;

  return (
    <div
      className={`overflow-hidden rounded-xl border transition-colors duration-200 ${
        isComplete
          ? 'border-emerald-500/30 bg-emerald-500/[0.03]'
          : 'border-zinc-800/70 bg-ink-800/30'
      }`}
    >
      <button
        onClick={onToggleExpand}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
      >
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
            isComplete ? 'bg-emerald-500/20 text-emerald-300' : 'bg-ink-700/70 text-zinc-500'
          }`}
        >
          {isComplete ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : `${completed}/${total}`}
        </span>

        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-200">
          {topic.title}
        </span>

        <span className="hidden w-24 shrink-0 sm:block">
          <ProgressBar value={pct} showLabel={false} size="sm" />
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onPracticeQuiz({ module, topic });
          }}
          title={`Practice quiz: ${topic.title}`}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 hover:text-emerald-200"
        >
          <Sparkles className="h-3 w-3" />
          <span className="hidden sm:inline">Quiz</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onExplain({ module, topic });
          }}
          title={`Explain: ${topic.title}`}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-sky-500/25 bg-sky-500/5 px-2 py-1 text-[11px] font-semibold text-sky-300 transition-colors hover:bg-sky-500/10"
        >
          <BookOpen className="h-3 w-3" />
          <span className="hidden sm:inline">Explain</span>
        </button>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        className={`grid transition-all duration-200 ease-out ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-1.5 border-t border-zinc-800/60 px-3.5 py-3">
            {topic.subtopics.map((s) => {
              const checked = !!done[s.key];
              return (
                <div
                  key={s.key}
                  className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-ink-700/40"
                >
                  <button
                    onClick={() => onToggle(s.key)}
                    className="flex flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-all duration-150 ${
                        checked
                          ? 'border-emerald-500 bg-emerald-500 text-ink-950'
                          : 'border-zinc-600 text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span
                      className={`text-[13px] font-medium transition-colors ${
                        checked ? 'text-emerald-200' : 'text-zinc-400'
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                  <button
                    onClick={() => onExplain({ module, topic, subtopic: s })}
                    title={`Explain: ${s.title}`}
                    className="shrink-0 rounded-md p-1 text-zinc-600 transition-colors hover:bg-sky-500/10 hover:text-sky-400"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onPracticeQuiz({ module, topic, subtopic: s })}
                    title={`Practice quiz: ${s.title}`}
                    className="shrink-0 rounded-md p-1 text-zinc-600 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

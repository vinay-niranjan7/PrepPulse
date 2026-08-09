import { GOALS } from '@/data/roadmap';
import { recordActivity } from '@/lib/streak';

export const RESULTS_STORAGE = 'preppulse:quiz_results';

export function getModuleTitle(moduleId) {
  for (const goal of GOALS) {
    const module = goal.modules.find((item) => item.id === moduleId);
    if (module) return module.title;
  }
  return moduleId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Normalizes whatever is in localStorage into an array of result records:
// { moduleId, moduleTitle, topicId?, topicTitle?, subtopicId?, subtopicTitle?, score, total, date }
// Supports the very first schema (module id -> {score,total,date}) and the
// module-only array schema used before topics/subtopics existed.
function normalizeResults(raw) {
  if (!raw) return [];

  if (Array.isArray(raw.results)) {
    return raw.results.filter(
      (result) =>
        result &&
        typeof result === 'object' &&
        typeof result.moduleId === 'string' &&
        Number(result.total) > 0,
    );
  }

  if (typeof raw === 'object') {
    return Object.entries(raw)
      .filter(
        ([moduleId, result]) =>
          moduleId !== 'results' &&
          result &&
          typeof result === 'object' &&
          Number(result.total) > 0,
      )
      .map(([moduleId, result]) => ({
        moduleId,
        score: Number(result.score) || 0,
        total: Number(result.total) || 0,
        date: result.date || new Date().toISOString(),
      }));
  }

  return [];
}

export function loadQuizResults() {
  try {
    const raw = localStorage.getItem(RESULTS_STORAGE);
    return normalizeResults(raw ? JSON.parse(raw) : null);
  } catch {
    return [];
  }
}

export function saveQuizResult(result) {
  try {
    const raw = localStorage.getItem(RESULTS_STORAGE);
    let parsed;
    try {
      parsed = raw ? JSON.parse(raw) : { results: [] };
    } catch {
      parsed = { results: [] };
    }

    const existing = normalizeResults(parsed);
    existing.push({
      goalId: result.goalId,
      moduleId: result.moduleId,
      moduleTitle: result.moduleTitle,
      topicId: result.topicId,
      topicTitle: result.topicTitle,
      subtopicId: result.subtopicId,
      subtopicTitle: result.subtopicTitle,
      score: result.score,
      total: result.total,
      date: new Date().toISOString(),
    });

    localStorage.setItem(RESULTS_STORAGE, JSON.stringify({ results: existing }));
    window.dispatchEvent(new Event('preppulse:quiz-result'));
    recordActivity();
  } catch {
    /* ignore quota / private-mode errors */
  }
}

// Aggregate score/total for every topic that has at least one quiz result
// (topic-level quizzes AND subtopic-level quizzes both roll up here).
export function getTopicMasteryMap(results) {
  const map = new Map(); // key: `${moduleId}::${topicId}` -> {score,total,moduleId,moduleTitle,topicId,topicTitle}
  for (const r of results) {
    if (!r.topicId) continue;
    const key = `${r.moduleId}::${r.topicId}`;
    const existing = map.get(key) ?? {
      moduleId: r.moduleId,
      moduleTitle: r.moduleTitle || getModuleTitle(r.moduleId),
      topicId: r.topicId,
      topicTitle: r.topicTitle || r.topicId,
      score: 0,
      total: 0,
    };
    existing.score += Number(r.score) || 0;
    existing.total += Number(r.total) || 0;
    map.set(key, existing);
  }
  return map;
}

export function getTopicMastery(results, moduleId, topicId) {
  const map = getTopicMasteryMap(results);
  const entry = map.get(`${moduleId}::${topicId}`);
  if (!entry || entry.total === 0) return { score: 0, total: 0, pct: 0 };
  return { ...entry, pct: Math.round((entry.score / entry.total) * 100) };
}

export function getSubtopicMastery(results, moduleId, topicId, subtopicId) {
  const relevant = results.filter(
    (r) => r.moduleId === moduleId && r.topicId === topicId && r.subtopicId === subtopicId,
  );
  const total = relevant.reduce((sum, r) => sum + (Number(r.total) || 0), 0);
  const score = relevant.reduce((sum, r) => sum + (Number(r.score) || 0), 0);
  if (total === 0) return { score: 0, total: 0, pct: 0 };
  return { score, total, pct: Math.round((score / total) * 100) };
}

// Best-available mastery for a quiz target: subtopic-specific if we have
// data, otherwise fall back to the parent topic's mastery, otherwise 0.
export function getTargetMastery(results, { moduleId, topicId, subtopicId }) {
  if (subtopicId) {
    const subMastery = getSubtopicMastery(results, moduleId, topicId, subtopicId);
    if (subMastery.total > 0) return subMastery;
  }
  return getTopicMastery(results, moduleId, topicId);
}

export function getDifficulty(masteryPct) {
  if (masteryPct < 40) return 'Easy';
  if (masteryPct <= 70) return 'Medium';
  return 'Hard';
}

// The topic most worth practicing again: the lowest-scoring topic, but
// only if it's actually weak. A single topic sitting at 100% should never
// be flagged just because it's the only (or lowest) one on record.
const NEEDS_PRACTICE_THRESHOLD = 70;

export function getWeakestTopic(results) {
  const map = getTopicMasteryMap(results);
  let weakest = null;
  for (const entry of map.values()) {
    if (entry.total === 0) continue;
    const pct = Math.round((entry.score / entry.total) * 100);
    if (!weakest || pct < weakest.pct) {
      weakest = { ...entry, pct };
    }
  }
  if (!weakest || weakest.pct >= NEEDS_PRACTICE_THRESHOLD) return null;
  return weakest;
}

export function formatRelativeDate(iso) {
  try {
    const date = new Date(iso);
    const now = new Date();
    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

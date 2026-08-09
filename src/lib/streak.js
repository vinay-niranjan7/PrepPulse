// Tracks which calendar days the user did something (completed a subtopic
// or a quiz) so the "Learning Streak" can be computed for real instead of
// being a fixed number.

export const ACTIVITY_STORAGE = 'preppulse:activity_days';
export const ACTIVITY_EVENT = 'preppulse:activity';

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadActivityDays() {
  try {
    const raw = localStorage.getItem(ACTIVITY_STORAGE);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((d) => typeof d === 'string') : [];
  } catch {
    return [];
  }
}

// Call whenever the user does something that counts toward the streak
// (marks a subtopic complete, finishes a quiz).
export function recordActivity() {
  try {
    const days = new Set(loadActivityDays());
    const key = todayKey();
    if (!days.has(key)) {
      days.add(key);
      localStorage.setItem(ACTIVITY_STORAGE, JSON.stringify([...days]));
    }
    window.dispatchEvent(new Event(ACTIVITY_EVENT));
  } catch {
    /* ignore quota / private-mode errors */
  }
}

// Consecutive-day streak ending today (or yesterday, so a streak doesn't
// vanish the moment the clock ticks past midnight before today's session).
export function getStreak() {
  const days = loadActivityDays();
  if (days.length === 0) return 0;

  const daySet = new Set(days);
  const oneDay = 86400000;
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const now = startOfDay(new Date());
  const hasToday = daySet.has(todayKey(now));
  const anchor = hasToday ? now : new Date(now.getTime() - oneDay);

  if (!daySet.has(todayKey(anchor))) return 0;

  let streak = 0;
  let cursor = anchor;
  while (daySet.has(todayKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - oneDay);
  }
  return streak;
}

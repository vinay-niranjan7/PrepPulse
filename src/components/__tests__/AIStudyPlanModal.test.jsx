import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AIStudyPlanModal from '@/components/AIStudyPlanModal';
import { GOALS } from '@/data/roadmap';
import { askGemini } from '@/lib/gemini';

vi.mock('@/lib/gemini', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, askGemini: vi.fn() };
});

const goal = GOALS[0];

beforeEach(() => {
  localStorage.clear();
});

describe('AIStudyPlanModal input clamping', () => {
  it('clamps an out-of-range "days" value to 90 before it reaches the prompt sent to Gemini', async () => {
    askGemini.mockResolvedValue(JSON.stringify({ summary: 'ok', days: [{ day: 1, focus: 'x', tasks: [] }] }));

    render(<AIStudyPlanModal goal={goal} done={{}} onClose={() => {}} />);

    fireEvent.change(screen.getByLabelText(/days/i), { target: { value: '9999' } });
    fireEvent.change(screen.getByPlaceholderText(/paste your gemini api key/i), {
      target: { value: 'fake-key' },
    });
    fireEvent.click(screen.getByRole('button', { name: /generate study plan/i }));

    await waitFor(() => expect(askGemini).toHaveBeenCalled());

    const [promptSent] = askGemini.mock.calls[0];
    expect(promptSent).toMatch(/90-day study plan/);
    expect(promptSent).not.toMatch(/9999-day/);
  });
});

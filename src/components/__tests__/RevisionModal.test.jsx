import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RevisionModal from '@/components/RevisionModal';
import { GOALS } from '@/data/roadmap';
import { askGemini } from '@/lib/gemini';

vi.mock('@/lib/gemini', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, askGemini: vi.fn() };
});

const goal = GOALS[0];

function typeApiKeyAndStart() {
  fireEvent.change(screen.getByPlaceholderText(/paste your gemini api key/i), {
    target: { value: 'fake-key' },
  });
  fireEvent.click(screen.getByRole('button', { name: /start revision/i }));
}

beforeEach(() => {
  localStorage.clear();
});

describe('RevisionModal — malformed AI response (the bug this test guards)', () => {
  it('does NOT crash and shows an error when Gemini omits "options"', async () => {
    askGemini.mockResolvedValue(
      JSON.stringify({
        questions: [
          { moduleId: 'x', topicId: 'y', question: 'What is a pointer?', correctIndex: 0 },
          // missing "options" entirely — this is exactly the shape that used
          // to crash the modal via q.options.map(...)
        ],
      }),
    );

    render(<RevisionModal goal={goal} onClose={() => {}} />);
    typeApiKeyAndStart();

    await waitFor(() => {
      expect(screen.getByText(/no usable revision questions were returned/i)).toBeInTheDocument();
    });

    // Still on setup screen, not crashed into an unrendered/broken quiz view.
    expect(screen.getByRole('button', { name: /start revision/i })).toBeInTheDocument();
  });

  it('does NOT crash and shows an error when correctIndex is out of range', async () => {
    askGemini.mockResolvedValue(
      JSON.stringify({
        questions: [
          {
            moduleId: 'x',
            topicId: 'y',
            question: 'What is a pointer?',
            options: ['A', 'B', 'C', 'D'],
            correctIndex: 7, // out of bounds
            explanation: 'n/a',
          },
        ],
      }),
    );

    render(<RevisionModal goal={goal} onClose={() => {}} />);
    typeApiKeyAndStart();

    await waitFor(() => {
      expect(screen.getByText(/no usable revision questions were returned/i)).toBeInTheDocument();
    });
  });
});

describe('RevisionModal — valid AI response', () => {
  it('renders the quiz question when Gemini returns a well-formed payload', async () => {
    askGemini.mockResolvedValue(
      JSON.stringify({
        questions: [
          {
            moduleId: goal.modules[0].id,
            topicId: goal.modules[0].topics[0].id,
            question: 'Which keyword declares a constant in Java?',
            options: ['var', 'final', 'const', 'let'],
            correctIndex: 1,
            explanation: '"final" makes a variable a constant.',
          },
        ],
      }),
    );

    render(<RevisionModal goal={goal} onClose={() => {}} />);
    typeApiKeyAndStart();

    await waitFor(() => {
      expect(screen.getByText(/which keyword declares a constant in java/i)).toBeInTheDocument();
    });

    expect(screen.getByText('final')).toBeInTheDocument();
  });
});

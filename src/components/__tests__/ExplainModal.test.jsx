import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExplainModal from '@/components/ExplainModal';
import { GOALS } from '@/data/roadmap';
import { askGemini } from '@/lib/gemini';

vi.mock('@/lib/gemini', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, askGemini: vi.fn() };
});

const goal = GOALS[0];
const module_ = goal.modules[0];
const topic = module_.topics[0];

beforeEach(() => {
  localStorage.clear();
});

describe('ExplainModal markdown rendering', () => {
  it('renders headers and bold text as real elements, not literal ##/** characters', async () => {
    askGemini.mockResolvedValue(
      [
        '## Simple explanation',
        'A **variable** holds a value.',
        '',
        '## Common mistake',
        'Forgetting to initialize it.',
      ].join('\n'),
    );

    render(<ExplainModal goal={goal} module={module_} topic={topic} onClose={() => {}} />);

    fireEvent.change(screen.getByPlaceholderText(/paste your gemini api key/i), {
      target: { value: 'fake-key' },
    });
    fireEvent.click(screen.getByRole('button', { name: /explain with ai/i }));

    await waitFor(() => {
      expect(screen.getByText('Simple explanation')).toBeInTheDocument();
    });

    // The bold word should be its own <strong> element...
    const bold = screen.getByText('variable');
    expect(bold.tagName).toBe('STRONG');

    // ...and the raw markdown syntax should not leak into the visible text.
    expect(document.body.textContent).not.toMatch(/##/);
    expect(document.body.textContent).not.toMatch(/\*\*/);
  });
});

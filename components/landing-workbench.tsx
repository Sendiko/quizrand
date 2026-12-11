'use client';

import { useState } from 'react';

interface SampleQuestion {
  id: string;
  topic: string;
  timerLabel: string;
  prompt: string;
  options: Array<{ id: string; label: string; text: string }>;
  correctId: string;
  explanation: string;
}

const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    id: 'storage',
    topic: 'Storage architecture',
    timerLabel: '58:42 remaining',
    prompt:
      'A media platform stores raw video uploads that are accessed frequently for 30 days, then rarely needed for compliance audits over 5 years. Which storage strategy minimizes long-term cost automatically?',
    options: [
      {
        id: 'a',
        label: 'A',
        text: 'Keep all objects in standard storage and run a monthly manual cleanup script.',
      },
      {
        id: 'b',
        label: 'B',
        text: 'Configure lifecycle rules to transition objects to infrequent access and deep archive tiers.',
      },
      {
        id: 'c',
        label: 'C',
        text: 'Replicate objects across three regions and enable accelerated transfer on the bucket.',
      },
    ],
    correctId: 'b',
    explanation:
      'Automated lifecycle rules move aging objects to lower-cost archival tiers without manual scripts or extra replication fees.',
  },
  {
    id: 'resilience',
    topic: 'High availability',
    timerLabel: '44:15 remaining',
    prompt:
      'An e-commerce checkout service must survive the sudden loss of an entire availability zone without dropping active customer requests. What deployment pattern satisfies this requirement?',
    options: [
      {
        id: 'a',
        label: 'A',
        text: 'Run compute instances behind a load balancer distributed across at least two availability zones.',
      },
      {
        id: 'b',
        label: 'B',
        text: 'Increase the single instance size and schedule hourly snapshots to object storage.',
      },
      {
        id: 'c',
        label: 'C',
        text: 'Place all application servers in one private subnet with a secondary elastic IP.',
      },
    ],
    correctId: 'a',
    explanation:
      'Distributing stateless instances across multiple availability zones behind a load balancer keeps traffic flowing when one zone fails.',
  },
  {
    id: 'security',
    topic: 'Access control',
    timerLabel: '31:08 remaining',
    prompt:
      'An application running on managed compute instances needs read-only access to a private object bucket. How should credentials be granted securely?',
    options: [
      {
        id: 'a',
        label: 'A',
        text: 'Embed long-lived access keys inside the application container environment variables.',
      },
      {
        id: 'b',
        label: 'B',
        text: 'Make the bucket publicly readable and restrict access by user-agent headers.',
      },
      {
        id: 'c',
        label: 'C',
        text: 'Attach a least-privilege IAM role to the compute instances for temporary credentials.',
      },
    ],
    correctId: 'c',
    explanation:
      'IAM instance roles supply short-lived credentials automatically and remove the risk of leaked static keys.',
  },
];

export function LandingWorkbench() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<string, string>>({});

  const current = SAMPLE_QUESTIONS[activeIndex];
  const selectedId = selectedByQuestion[current.id] ?? null;
  const isCorrect = selectedId === current.correctId;

  return (
    <div
      className="qr-surface mx-auto w-full max-w-5xl overflow-hidden shadow-[0_24px_64px_rgb(14_19_31_/_0.07)]"
      aria-label="Interactive practice question preview"
    >
      {/* Top workbench bar */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div
          role="tablist"
          aria-label="Sample practice topics"
          className="inline-flex w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 sm:w-auto"
        >
          {SAMPLE_QUESTIONS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`flex-1 rounded-[7px] px-3.5 py-2 text-[0.875rem] font-medium transition-[background-color,color] duration-200 sm:flex-initial ${
                  active
                    ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.topic}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-5 text-[0.875rem] text-[var(--text-muted)] tabular-nums sm:justify-end">
          <span>Question {activeIndex + 1} of {SAMPLE_QUESTIONS.length}</span>
          <span className="font-semibold text-[var(--text-primary)]">{current.timerLabel}</span>
        </div>
      </div>

      {/* Thin progress track */}
      <div className="h-[3px] w-full bg-[var(--bg-subtle)]">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-300 ease-out"
          style={{ width: `${((activeIndex + 1) / SAMPLE_QUESTIONS.length) * 100}%` }}
        />
      </div>

      {/* Main question canvas */}
      <div className="p-6 sm:p-9">
        <p className="max-w-[65ch] font-display text-[1.5rem] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--text-primary)]">
          {current.prompt}
        </p>

        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer choices">
          {current.options.map((option) => {
            const isSelected = selectedId === option.id;
            const isRightOption = option.id === current.correctId;
            const showCorrect = selectedId !== null && isRightOption;
            const showIncorrect = isSelected && !isRightOption;

            let rowStyle =
              'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]/45';
            let letterStyle =
              'border-[var(--border-strong)] bg-transparent text-[var(--text-muted)]';

            if (showCorrect) {
              rowStyle =
                'border-[var(--status-correct-border)] bg-[var(--status-correct-bg)]';
              letterStyle =
                'border-[var(--status-correct)] bg-[var(--status-correct)] text-white';
            } else if (showIncorrect) {
              rowStyle =
                'border-[var(--status-error-border)] bg-[var(--status-error-bg)]';
              letterStyle =
                'border-[var(--status-error)] bg-[var(--status-error)] text-white';
            } else if (isSelected) {
              rowStyle = 'border-[var(--accent)] bg-[var(--accent-soft)]';
              letterStyle = 'border-[var(--accent)] bg-[var(--accent)] text-white';
            }

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() =>
                  setSelectedByQuestion((prev) => ({
                    ...prev,
                    [current.id]: option.id,
                  }))
                }
                className={`flex w-full items-start gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-[background-color,border-color] duration-200 ${rowStyle}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border text-[0.875rem] font-semibold tabular-nums transition-[background-color,border-color,color] duration-200 ${letterStyle}`}
                >
                  {option.label}
                </span>
                <span className="text-[1rem] leading-[1.55] text-[var(--text-primary)]">
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant feedback shelf */}
        <div className="mt-6 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          {selectedId ? (
            <p className="max-w-[60ch] text-[0.875rem] leading-[1.55] text-[var(--text-muted)]">
              <strong
                className="font-semibold"
                style={{
                  color: isCorrect ? 'var(--status-correct)' : 'var(--status-error)',
                }}
              >
                {isCorrect ? 'Correct. ' : 'Not quite. '}
              </strong>
              {current.explanation}
            </p>
          ) : (
            <p className="text-[0.875rem] text-[var(--text-muted)]">
              Select an answer above to test instant review feedback.
            </p>
          )}

          {activeIndex < SAMPLE_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => prev + 1)}
              className="qr-btn-secondary qr-btn-compact shrink-0 self-start sm:self-center"
            >
              Next sample
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelectedByQuestion({});
                setActiveIndex(0);
              }}
              className="qr-btn-secondary qr-btn-compact shrink-0 self-start sm:self-center"
            >
              Reset preview
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

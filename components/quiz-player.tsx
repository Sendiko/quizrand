'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { getQuestionSelectionLimit } from '@/lib/quiz';

interface QuizPlayerProps {
  quiz: {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    timeLimitMinutes: number | null;
    questions: Array<{
      id: string;
      text: string;
      header: string | null;
      explanation: string | null;
      order: number;
      options: Array<{
        id: string;
        text: string;
        order: number;
      }>;
    }>;
  };
  activeAttempt: {
    id: string;
    quizId: string;
    userId: string | null;
    score: number;
    totalQuestions: number;
    correctAnswersCount: number;
    currentQuestionIndex: number;
    status: string;
    startedAt: Date;
    completedAt: Date | null;
    timeSpentSeconds: number | null;
    answers: Array<{
      questionId: string;
      selectedOptionId: string | null;
    }>;
  } | null;
}

const STORAGE_PREFIX = 'quizrand-active-quiz';
const DEFAULT_TIME_OPTIONS = [0, 60, 90];

type QuizAnswerState = Record<string, string[]>;

type PersistedState = {
  selectedTimer: number;
  timeLeft: number;
  answers: QuizAnswerState;
  currentQuestionIndex: number;
  savedAt: number;
};

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatTimestamp(value: number) {
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function getPersistedState(quizId: string): PersistedState | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}:${quizId}`);

    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored) as Partial<PersistedState>;

    if (
      typeof parsed.selectedTimer === 'number' &&
      typeof parsed.timeLeft === 'number' &&
      parsed.answers &&
      typeof parsed.answers === 'object'
    ) {
      return {
        selectedTimer: parsed.selectedTimer,
        timeLeft: parsed.timeLeft,
        answers: Object.fromEntries(
          Object.entries(parsed.answers).map(([questionId, selectedOptions]) => [
            questionId,
            Array.isArray(selectedOptions)
              ? selectedOptions.filter((optionId): optionId is string => typeof optionId === 'string')
              : typeof selectedOptions === 'string'
                ? [selectedOptions]
                : [],
          ])
        ),
        currentQuestionIndex:
          typeof parsed.currentQuestionIndex === 'number' ? parsed.currentQuestionIndex : 0,
        savedAt: parsed.savedAt ?? Date.now(),
      };
    }
  } catch {
    // Ignore malformed persisted data.
  }

  return null;
}

function persistState(quizId: string, state: PersistedState) {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(`${STORAGE_PREFIX}:${quizId}`, JSON.stringify(state));
}

function buildAnswersFromAttempt(attempt: QuizPlayerProps['activeAttempt']) {
  if (!attempt?.answers) {
    return {};
  }

  return attempt.answers.reduce<QuizAnswerState>((acc, answer) => {
    if (answer.selectedOptionId) {
      acc[answer.questionId] = [...(acc[answer.questionId] ?? []), answer.selectedOptionId];
    }

    return acc;
  }, {});
}

export function QuizPlayer({ quiz, activeAttempt }: QuizPlayerProps) {
  const router = useRouter();
  const [showSetup, setShowSetup] = useState<boolean>(() => !activeAttempt);
  const [isStartingQuiz, setIsStartingQuiz] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<QuizAnswerState>(() => {
    const persisted = getPersistedState(quiz.id);
    if (persisted) {
      return persisted.answers;
    }

    return buildAnswersFromAttempt(activeAttempt);
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(() => {
    const persisted = getPersistedState(quiz.id);

    if (persisted) {
      return persisted.currentQuestionIndex;
    }

    return activeAttempt?.currentQuestionIndex ?? 0;
  });

  const [selectedTimer, setSelectedTimer] = useState<number>(() => {
    const persisted = getPersistedState(quiz.id);
    if (persisted) {
      return persisted.selectedTimer;
    }

    return quiz.timeLimitMinutes ?? 0;
  });

  const [timeLeft, setTimeLeft] = useState<number>(() => {
    const persisted = getPersistedState(quiz.id);
    if (persisted) {
      return persisted.timeLeft;
    }

    if (activeAttempt?.timeSpentSeconds && (quiz.timeLimitMinutes ?? 0) > 0) {
      const totalSeconds = (quiz.timeLimitMinutes ?? 0) * 60;
      return Math.max(0, totalSeconds - activeAttempt.timeSpentSeconds);
    }

    return selectedTimer > 0 ? selectedTimer * 60 : 0;
  });

  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => {
    const persisted = getPersistedState(quiz.id);

    return persisted ? formatTimestamp(persisted.savedAt) : null;
  });

  useEffect(() => {
    if (showSetup || selectedTimer === 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [selectedTimer, showSetup]);

  useEffect(() => {
    const persistedState: PersistedState = {
      selectedTimer,
      timeLeft,
      answers: selectedOptions,
      currentQuestionIndex,
      savedAt: Date.now(),
    };

    persistState(quiz.id, persistedState);
  }, [currentQuestionIndex, quiz.id, selectedOptions, selectedTimer, timeLeft]);

  useEffect(() => {
    const persistOnLeave = () => {
      const persistedState: PersistedState = {
        selectedTimer,
        timeLeft,
        answers: selectedOptions,
        currentQuestionIndex,
        savedAt: Date.now(),
      };

      persistState(quiz.id, persistedState);

      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon(
          '/api/quiz/save-progress',
          JSON.stringify({
            quizId: quiz.id,
            answerMap: selectedOptions,
            timeLeft,
            timerMinutes: selectedTimer,
            currentIndex: currentQuestionIndex,
          })
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistOnLeave();
      }
    };

    window.addEventListener('beforeunload', persistOnLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', persistOnLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentQuestionIndex, quiz.id, selectedOptions, selectedTimer, timeLeft]);

  const answeredCount = Object.values(selectedOptions).filter((arr) => arr.length > 0).length;
  const progressPercent = Math.round((answeredCount / quiz.questions.length) * 100);
  const currentQuestion = quiz.questions[currentQuestionIndex] ?? quiz.questions[0];
  const currentSelection = selectedOptions[currentQuestion.id] ?? [];
  const selectionLimit = getQuestionSelectionLimit(currentQuestion.text);

  const handleSelect = (questionId: string, optionId: string) => {
    setSelectedOptions((previous) => {
      const current = previous[questionId] ?? [];
      const limit = getQuestionSelectionLimit(
        quiz.questions.find((question) => question.id === questionId)?.text ?? ''
      );

      if (!current.includes(optionId) && limit !== null && current.length >= limit) {
        return previous;
      }

      const nextSelection = current.includes(optionId)
        ? current.filter((selectedId) => selectedId !== optionId)
        : [...current, optionId];

      return {
        ...previous,
        [questionId]: nextSelection,
      };
    });
  };

  const handleTimerOptionChange = (option: number) => {
    setSelectedTimer(option);
    setTimeLeft(option > 0 ? option * 60 : 0);
  };

  const startQuiz = async () => {
    setIsStartingQuiz(true);

    try {
      const response = await fetch('/api/quiz/save-progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quizId: quiz.id,
          answerMap: selectedOptions,
          timeLeft,
          timerMinutes: selectedTimer,
          currentIndex: currentQuestionIndex,
        }),
      });

      if (!response.ok) {
        throw new Error('Could not start quiz');
      }

      const persistedState: PersistedState = {
        selectedTimer,
        timeLeft,
        answers: selectedOptions,
        currentQuestionIndex,
        savedAt: Date.now(),
      };

      persistState(quiz.id, persistedState);
      setLastSavedAt(formatTimestamp(persistedState.savedAt));
      setShowSetup(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsStartingQuiz(false);
    }
  };

  const saveProgress = async () => {
    const response = await fetch('/api/quiz/save-progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quizId: quiz.id,
        answerMap: selectedOptions,
        timeLeft,
        timerMinutes: selectedTimer,
        currentIndex: currentQuestionIndex,
      }),
    });

    if (!response.ok) {
      throw new Error('Could not save progress');
    }

    setLastSavedAt(formatTimestamp(Date.now()));
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quizId: quiz.id,
          answerMap: selectedOptions,
          timeLeft,
          timerMinutes: selectedTimer,
          currentIndex: currentQuestionIndex,
        }),
      });

      if (!response.ok) {
        throw new Error('Could not submit quiz');
      }

      localStorage.removeItem(`${STORAGE_PREFIX}:${quiz.id}`);
      router.push(`/quiz/${quiz.id}/review`);
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {showSetup ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e131f]/55 px-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-setup-heading"
        >
          <div className="qr-surface w-full max-w-md p-6 shadow-[0_24px_64px_rgb(14_19_31_/_0.22)] sm:p-7">
            <h2
              id="quiz-setup-heading"
              className="font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]"
            >
              Choose your timer
            </h2>
            <p className="mt-2 text-[1rem] text-[var(--text-muted)]">
              Pick a pace for <span className="font-medium text-[var(--text-primary)]">{quiz.title}</span>.
              You can adjust this anytime during the session.
            </p>

            <div className="mt-6 space-y-2.5" role="radiogroup" aria-label="Timer options">
              {DEFAULT_TIME_OPTIONS.map((option) => {
                const active = selectedTimer === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleTimerOptionChange(option)}
                    className={`flex w-full items-center justify-between rounded-[11px] border px-4 py-3.5 text-left transition-[background-color,border-color] duration-150 cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <span className="text-[1rem] font-medium">
                      {option === 0 ? 'Untimed practice' : `${option} minutes`}
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 transition-colors duration-150 ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)]'
                          : 'border-[var(--border-strong)] bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <Link
                href="/quizzes"
                className="text-[0.875rem] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Back to quizzes
              </Link>
              <button
                type="button"
                onClick={startQuiz}
                disabled={isStartingQuiz}
                className="qr-btn-primary qr-btn-compact"
              >
                {isStartingQuiz ? 'Starting...' : 'Start quiz'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Focused sticky exam top bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/quizzes"
              className="shrink-0 text-[0.875rem] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              ← Quizzes
            </Link>
            <span className="h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
            <h1 className="truncate font-display text-[1rem] font-semibold text-[var(--text-primary)]">
              {quiz.title}
            </h1>
          </div>

          <div className="flex items-center gap-4 text-[0.875rem] tabular-nums">
            <label className="hidden items-center gap-2 text-[var(--text-muted)] sm:flex">
              <span>Timer</span>
              <select
                value={selectedTimer}
                onChange={(event) => handleTimerOptionChange(Number(event.target.value))}
                className="qr-select"
              >
                {DEFAULT_TIME_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === 0 ? 'Untimed' : `${option} min`}
                  </option>
                ))}
              </select>
            </label>

            {selectedTimer > 0 ? (
              <span
                className="rounded-[8px] px-3 py-1.5 font-semibold"
                style={{
                  backgroundColor:
                    timeLeft < 300 ? 'var(--status-warn-bg)' : 'var(--accent-soft)',
                  color: timeLeft < 300 ? 'var(--status-warn)' : 'var(--accent-text)',
                }}
              >
                {formatClock(timeLeft)}
              </span>
            ) : null}

            <span className="font-medium text-[var(--text-muted)]">
              {answeredCount}/{quiz.questions.length} answered
            </span>
          </div>
        </div>

        {/* Thin progress track */}
        <div className="h-[3px] w-full bg-[var(--bg-subtle)]">
          <div
            className="h-full bg-[var(--accent)] transition-[width] duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(240px,0.85fr)]">
          {/* Primary Question Sheet */}
          <section className="qr-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-4 text-[0.875rem] text-[var(--text-muted)] tabular-nums">
              <span className="font-semibold text-[var(--text-primary)]">
                Question {currentQuestionIndex + 1} of {quiz.questions.length}
              </span>
              {currentQuestion.header ? <span>{currentQuestion.header}</span> : null}
            </div>

            <h2 className="mt-6 max-w-[65ch] font-display text-[1.5rem] font-semibold leading-[1.32] tracking-[-0.02em] text-[var(--text-primary)]">
              {currentQuestion.text}
            </h2>

            {selectionLimit !== null ? (
              <p className="mt-3 text-[0.875rem] font-medium text-[var(--accent-text)] tabular-nums">
                Select {selectionLimit} {selectionLimit === 1 ? 'answer' : 'answers'}
                {currentSelection.length > 0
                  ? ` (${currentSelection.length}/${selectionLimit} selected)`
                  : ''}
              </p>
            ) : null}

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((option) => {
                const isSelected = selectedOptions[currentQuestion.id]?.includes(option.id) ?? false;
                const isSelectionLimitReached =
                  selectionLimit !== null && currentSelection.length >= selectionLimit;

                return (
                  <div
                    key={option.id}
                    className={`flex w-full min-w-0 items-center rounded-[11px] border px-3 py-2.5 text-left transition-[background-color,border-color] duration-150 ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]/45'
                    }`}
                  >
                    <FormControlLabel
                      className="m-0 min-w-0 flex-1"
                      control={
                        <Checkbox
                          checked={isSelected}
                          disabled={isSelectionLimitReached && !isSelected}
                          onChange={() => handleSelect(currentQuestion.id, option.id)}
                          slotProps={{
                            input: {
                              'aria-label': option.text,
                            },
                          }}
                        />
                      }
                      label={
                        <span className="block min-w-0 whitespace-normal break-words text-[1rem] leading-[1.55] text-[var(--text-primary)]">
                          {option.text}
                        </span>
                      }
                      sx={{
                        '& .MuiFormControlLabel-label': {
                          minWidth: 0,
                          flex: 1,
                        },
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
              <button
                type="button"
                onClick={() => setCurrentQuestionIndex((previous) => Math.max(0, previous - 1))}
                disabled={currentQuestionIndex === 0}
                className="qr-btn-secondary qr-btn-compact"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setCurrentQuestionIndex((previous) =>
                    Math.min(quiz.questions.length - 1, previous + 1)
                  )
                }
                disabled={currentQuestionIndex === quiz.questions.length - 1}
                className="qr-btn-primary qr-btn-compact"
              >
                Next question
              </button>
            </div>
          </section>

          {/* Compact Question Navigator */}
          <aside className="qr-surface h-fit p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="text-[1rem] font-semibold text-[var(--text-primary)]">Questions</h3>
              <span className="text-[0.875rem] text-[var(--text-muted)] tabular-nums">
                {progressPercent}% done
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 tabular-nums">
              {quiz.questions.map((question, index) => {
                const isCurrent = index === currentQuestionIndex;
                const isAnswered = (selectedOptions[question.id]?.length ?? 0) > 0;

                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => setCurrentQuestionIndex(index)}
                    className={`flex h-10 items-center justify-center rounded-[8px] border text-[0.875rem] font-semibold transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                      isCurrent
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-on)]'
                        : isAnswered
                          ? 'border-[var(--status-correct-border)] bg-[var(--status-correct-bg)] text-[var(--status-correct)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                    aria-label={`Go to question ${index + 1}`}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-[0.875rem] text-[var(--text-muted)]">
              <button
                type="button"
                onClick={saveProgress}
                className="font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
              >
                Save progress
              </button>
              {lastSavedAt ? <span className="tabular-nums">Saved {lastSavedAt}</span> : null}
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={submitQuiz}
                disabled={isSubmitting}
                className="qr-btn-primary w-full"
              >
                {isSubmitting ? 'Submitting...' : 'Finish quiz'}
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

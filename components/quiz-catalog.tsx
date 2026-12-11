'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

export interface QuizCatalogItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  timeLimitMinutes: number | null;
  createdAt: string;
  questionCount: number;
  completed: boolean;
}

interface QuizCatalogProps {
  quizzes: QuizCatalogItem[];
}

export function QuizCatalog({ quizzes }: QuizCatalogProps) {
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(quizzes.map((q) => q.category?.trim() || 'General'))
    ).sort();
    return ['All', ...unique];
  }, [quizzes]);

  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleQuizzes = useMemo(() => {
    if (selectedCategory === 'All') {
      return quizzes;
    }
    return quizzes.filter(
      (q) => (q.category?.trim() || 'General') === selectedCategory
    );
  }, [quizzes, selectedCategory]);

  return (
    <div>
      {categories.length > 2 ? (
        <div
          role="tablist"
          aria-label="Filter quizzes by category"
          className="mb-6 inline-flex flex-wrap gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-[7px] px-3.5 py-1.5 text-[0.875rem] font-medium transition-[background-color,color] duration-150 cursor-pointer ${
                  active
                    ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      ) : null}

      {visibleQuizzes.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleQuizzes.map((quiz) => (
            <article
              key={quiz.id}
              className="qr-surface flex flex-col justify-between p-6 transition-[border-color] duration-150 hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3 text-[0.875rem] text-[var(--text-muted)] tabular-nums">
                  <span className="truncate font-medium text-[var(--accent-text)]">
                    {quiz.category || 'General'}
                  </span>
                  <span className="shrink-0">
                    {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}
                  </span>
                </div>

                <h2 className="mt-2.5 font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)] break-words">
                  {quiz.title}
                </h2>

                <p className="mt-2.5 text-[1rem] leading-[1.55] text-[var(--text-muted)]">
                  {quiz.description ||
                    'Practice this set to test your recall and review detailed explanations.'}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center justify-between text-[0.875rem] text-[var(--text-muted)] tabular-nums">
                  <span>
                    {quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes} min` : 'Untimed'}
                  </span>
                  <span>{quiz.createdAt}</span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <Link
                    href={`/quiz/${quiz.id}`}
                    className="qr-btn-primary qr-btn-compact flex-1"
                  >
                    {quiz.completed ? 'Retake quiz' : 'Start quiz'}
                  </Link>

                  {quiz.completed ? (
                    <Link
                      href={`/quiz/${quiz.id}/review`}
                      className="qr-btn-secondary qr-btn-compact"
                    >
                      Review
                    </Link>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="qr-surface p-10 text-center text-[1rem] text-[var(--text-muted)]">
          No quizzes available in this category yet.
        </div>
      )}
    </div>
  );
}

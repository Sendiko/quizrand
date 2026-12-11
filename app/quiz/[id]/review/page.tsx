import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/session';

export default async function QuizReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { order: 'asc' },
        include: {
          options: {
            orderBy: { order: 'asc' },
          },
        },
      },
    },
  });

  if (!quiz) {
    notFound();
  }

  const attempt = await prisma.quizAttempt.findFirst({
    where: {
      userId: session.id,
      quizId: id,
      status: 'COMPLETED',
    },
    orderBy: { completedAt: 'desc' },
    include: {
      answers: {
        include: {
          selectedOption: true,
        },
      },
    },
  });

  if (!attempt) {
    redirect(`/quiz/${id}`);
  }

  const totalQuestions = attempt.totalQuestions || quiz.questions.length;
  const percentageScore =
    totalQuestions > 0 ? Math.round((attempt.correctAnswersCount / totalQuestions) * 100) : 0;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/quizzes"
            className="text-[0.875rem] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            ← Back to quizzes
          </Link>

          <div className="flex items-center gap-4 text-[0.875rem] tabular-nums">
            <span className="font-semibold text-[var(--text-primary)]">
              {attempt.correctAnswersCount}/{totalQuestions} correct
            </span>
            <span className="font-semibold text-[var(--accent-text)]">{percentageScore}%</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Review summary sheet */}
        <section className="qr-surface p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[60ch]">
              <h1 className="font-display text-[2rem] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)]">
                {quiz.title}
              </h1>
              {quiz.description ? (
                <p className="mt-2 text-[1rem] text-[var(--text-muted)]">{quiz.description}</p>
              ) : null}
            </div>

            <div className="flex items-baseline gap-6 tabular-nums">
              <div>
                <p className="text-[0.875rem] text-[var(--text-muted)]">Score</p>
                <p className="font-display text-[2rem] font-bold leading-none text-[var(--text-primary)]">
                  {percentageScore}%
                </p>
              </div>
              <div>
                <p className="text-[0.875rem] text-[var(--text-muted)]">Correct</p>
                <p className="font-display text-[2rem] font-bold leading-none text-[var(--status-correct)]">
                  {attempt.correctAnswersCount}/{totalQuestions}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{ width: `${percentageScore}%` }}
            />
          </div>

          <div className="mt-6 flex justify-end">
            <Link href={`/quiz/${quiz.id}`} className="qr-btn-primary qr-btn-compact">
              Retake quiz
            </Link>
          </div>
        </section>

        {/* Detailed answer sheet */}
        <section className="mt-8 space-y-6">
          {quiz.questions.map((question, index) => {
            const answers = attempt.answers.filter((item) => item.questionId === question.id);
            const selectedOptionIds = new Set(
              answers.flatMap((answer) => (answer.selectedOptionId ? [answer.selectedOptionId] : []))
            );
            const selectedOptions = question.options.filter((option) =>
              selectedOptionIds.has(option.id)
            );
            const correctOptions = question.options.filter((option) => option.isCorrect);
            const isCorrect = answers.length > 0 && answers.every((answer) => answer.isCorrect);

            return (
              <article key={question.id} className="qr-surface p-6 sm:p-7">
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4 text-[0.875rem]">
                  <span className="font-semibold text-[var(--text-muted)] tabular-nums">
                    Question {index + 1}
                    {question.header ? ` · ${question.header}` : ''}
                  </span>
                  <span
                    className="font-semibold"
                    style={{
                      color: isCorrect ? 'var(--status-correct)' : 'var(--status-error)',
                    }}
                  >
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                <h2 className="mt-5 max-w-[65ch] font-display text-[1.5rem] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--text-primary)]">
                  {question.text}
                </h2>

                <div className="mt-5 space-y-2.5">
                  {question.options.map((option) => {
                    const isSelected = selectedOptionIds.has(option.id);
                    const isCorrectOption = option.isCorrect;

                    let styleClass =
                      'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60';
                    if (isCorrectOption) {
                      styleClass =
                        'border-[var(--status-correct-border)] bg-[var(--status-correct-bg)]';
                    } else if (isSelected && !isCorrectOption) {
                      styleClass =
                        'border-[var(--status-error-border)] bg-[var(--status-error-bg)]';
                    }

                    return (
                      <div
                        key={option.id}
                        className={`flex flex-col gap-1 rounded-[10px] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${styleClass}`}
                      >
                        <span className="text-[1rem] leading-[1.55] text-[var(--text-primary)]">
                          {option.text}
                        </span>
                        {isCorrectOption || isSelected ? (
                          <span
                            className="shrink-0 text-[0.875rem] font-semibold"
                            style={{
                              color: isCorrectOption
                                ? 'var(--status-correct)'
                                : 'var(--status-error)',
                            }}
                          >
                            {isCorrectOption ? 'Correct answer' : 'Your choice'}
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-[0.875rem] leading-[1.6] text-[var(--text-muted)]">
                  <p className="max-w-[65ch]">
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Your answer:{' '}
                    </strong>
                    {selectedOptions.length > 0
                      ? selectedOptions.map((option) => option.text).join(', ')
                      : 'No answer selected'}
                  </p>
                  <p className="mt-1.5 max-w-[65ch]">
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Correct answer:{' '}
                    </strong>
                    {correctOptions.map((option) => option.text).join(', ')}
                  </p>
                  {question.explanation ? (
                    <p className="mt-3 max-w-[65ch] text-[1rem] leading-[1.6] text-[var(--text-primary)]">
                      <strong className="font-semibold">Explanation: </strong>
                      {question.explanation}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

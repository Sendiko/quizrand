import Link from 'next/link';
import { DashboardAppBar } from '@/components/dashboard-app-bar';
import { BrandMark } from '@/components/brand-mark';
import { QuizCatalog } from '@/components/quiz-catalog';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/session';

export default async function QuizzesPage() {
  const session = await getSession();

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-primary)]">
        <div className="qr-surface w-full max-w-md p-8 text-center">
          <div className="flex justify-center">
            <BrandMark href="/" />
          </div>
          <h1 className="mt-6 font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em]">
            Sign in to view quizzes
          </h1>
          <p className="mt-2 text-[1rem] text-[var(--text-muted)]">
            Sign in to browse the quiz library, track your scores, and review explanations.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/login" className="qr-btn-primary">
              Sign in
            </Link>
            <Link href="/register" className="qr-btn-secondary">
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const quizzes = await prisma.quiz.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      timeLimitMinutes: true,
      createdAt: true,
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  const completedQuizIds = new Set(
    (
      await prisma.quizAttempt.findMany({
        where: {
          userId: session.id,
          status: 'COMPLETED',
        },
        select: {
          quizId: true,
        },
      })
    ).map((attempt) => attempt.quizId)
  );

  const formattedQuizzes = quizzes.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    category: quiz.category,
    timeLimitMinutes: quiz.timeLimitMinutes,
    questionCount: quiz._count.questions,
    completed: completedQuizIds.has(quiz.id),
    createdAt: new Intl.DateTimeFormat('en', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(quiz.createdAt)),
  }));

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <DashboardAppBar
        displayName={session.name || session.username || session.email.split('@')[0]}
        email={session.email}
        availableQuizzes={quizzes.length}
        title="Browse available quizzes"
        currentPath="/quizzes"
        quizzes={quizzes.map(({ id, title, category }) => ({ id, title, category }))}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-[2rem] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)]">
              Available quizzes
            </h1>
            <p className="mt-1.5 text-[1rem] text-[var(--text-muted)]">
              Pick a practice set to start a timed or untimed session.
            </p>
          </div>
          <p className="text-[0.875rem] font-medium text-[var(--text-muted)] tabular-nums">
            {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'}
          </p>
        </div>

        <QuizCatalog quizzes={formattedQuizzes} />
      </main>
    </div>
  );
}

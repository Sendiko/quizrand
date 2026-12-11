import Link from 'next/link';
import { DashboardAppBar } from '@/components/dashboard-app-bar';
import { LandingHeader } from '@/components/landing-header';
import { LandingWorkbench } from '@/components/landing-workbench';
import { BrandMark } from '@/components/brand-mark';
import { prisma } from '@/lib/db';
import { getUserDashboard } from '@/lib/progress';
import { getSession } from '@/lib/session';

function formatDate(date: Date | null | undefined) {
  if (!date) {
    return 'Not started yet';
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

function formatStatus(status: string) {
  if (status === 'COMPLETED') {
    return 'Completed';
  }

  if (status === 'IN_PROGRESS') {
    return 'In progress';
  }

  return 'Started';
}

export default async function Home() {
  const session = await getSession();

  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Hero surface bleeding seamlessly to y = 0 behind borderless header */}
        <div
          className="relative"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% -10%, color-mix(in srgb, var(--accent) 11%, transparent), transparent 70%)',
          }}
        >
          <LandingHeader />

          <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="qr-animate-rise font-display text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--text-primary)]">
                Practice until the answer is instinct.
              </h1>

              <p className="qr-animate-rise-delay-1 mx-auto mt-6 max-w-[48ch] text-[1rem] leading-[1.6] text-[var(--text-muted)]">
                Timed exam simulations, multi-select drills, and clear explanations built for steady
                mastery.
              </p>

              <div className="qr-animate-rise-delay-2 mt-8 flex justify-center">
                <Link href="/register" className="qr-btn-primary">
                  Start practicing
                </Link>
              </div>
            </div>

            <div className="qr-animate-rise-delay-2 mt-14 sm:mt-16">
              <LandingWorkbench />
            </div>
          </section>
        </div>

        {/* Full-bleed dark graphite architectural pacing band */}
        <section className="bg-[var(--bg-inverse)] py-20 text-[var(--text-inverse)] sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-8">
            <div className="max-w-[52ch]">
              <h2 className="font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-inverse)]">
                Simulate real exam pacing without losing your place
              </h2>
              <p className="mt-4 text-[1rem] leading-[1.65] text-[var(--text-inverse-muted)]">
                Choose between untimed study sessions, 60 minute drills, or full 90 minute exam
                blocks. Every answer and remaining second saves automatically so you can pause and
                resume across devices.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-[var(--border-inverse)] pt-6 tabular-nums">
                <div>
                  <p className="font-display text-[1.5rem] font-semibold text-[var(--text-inverse)]">
                    Untimed
                  </p>
                  <p className="mt-1 text-[0.875rem] text-[var(--text-inverse-muted)]">
                    Deep review
                  </p>
                </div>
                <div>
                  <p className="font-display text-[1.5rem] font-semibold text-[var(--text-inverse)]">
                    60 min
                  </p>
                  <p className="mt-1 text-[0.875rem] text-[var(--text-inverse-muted)]">
                    Focused drill
                  </p>
                </div>
                <div>
                  <p className="font-display text-[1.5rem] font-semibold text-[var(--text-inverse)]">
                    90 min
                  </p>
                  <p className="mt-1 text-[0.875rem] text-[var(--text-inverse-muted)]">
                    Full simulation
                  </p>
                </div>
              </div>
            </div>

            {/* Bespoke architectural exam pacing schematic */}
            <div
              className="rounded-[14px] border border-[var(--border-inverse)] bg-[var(--bg-inverse-subtle)] p-6 sm:p-8"
              aria-hidden="true"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-inverse)] pb-4 text-[0.875rem] tabular-nums">
                <span className="font-medium text-[var(--text-inverse)]">
                  Solutions Architect Practice Set
                </span>
                <span className="font-semibold text-[#89abff]">42 / 65 answered</span>
              </div>

              <div className="mt-6 grid grid-cols-10 gap-2 tabular-nums">
                {Array.from({ length: 30 }, (_, index) => {
                  const isCurrent = index === 18;
                  const isAnswered = index < 18 || (index > 19 && index < 24);
                  return (
                    <div
                      key={index}
                      className={`flex h-9 items-center justify-center rounded-[7px] border text-[0.875rem] font-medium ${
                        isCurrent
                          ? 'border-[#4d7cff] bg-[#1446e6] text-white'
                          : isAnswered
                            ? 'border-[#1f6b50] bg-[#0f2920] text-[#6ee7b7]'
                            : 'border-[var(--border-inverse)] bg-transparent text-[var(--text-inverse-muted)]'
                      }`}
                    >
                      {index + 1}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-inverse)] pt-4 text-[0.875rem] text-[var(--text-inverse-muted)] tabular-nums">
                <span>Progress saved automatically</span>
                <span className="font-semibold text-[var(--text-inverse)]">38:14 left</span>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial feature flow on crisp surface */}
        <section className="bg-[var(--bg-surface)] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="max-w-[30ch] font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]">
              Everything you need for focused study, nothing in the way
            </h2>

            <div className="mt-10 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {[
                {
                  title: 'Review every decision with clarity',
                  body: 'Compare your selected answers directly against the correct options and read concise explanations for every question right after finishing.',
                },
                {
                  title: 'Track accuracy across every attempt',
                  body: 'Your dashboard surfaces completion rate, average score, and highest score per quiz so you know immediately which topics need another pass.',
                },
                {
                  title: 'Handle single and multi-select prompts naturally',
                  body: 'Selection limits adapt automatically to each question prompt, preventing accidental over-selection during complex technical scenarios.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="grid gap-3 py-8 md:grid-cols-[0.85fr_1.15fr] md:gap-12"
                >
                  <h3 className="text-[1rem] font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="max-w-[65ch] text-[1rem] leading-[1.65] text-[var(--text-muted)]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing cobalt band */}
        <section className="bg-[var(--accent)] py-16 text-[var(--accent-on)] sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <h2 className="font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em]">
                Ready for your next practice session?
              </h2>
              <p className="mt-2 max-w-[52ch] text-[1rem] opacity-90">
                Create a free account to unlock the full quiz library and keep your scores saved.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[10px] bg-white px-6 text-[1rem] font-semibold text-[#0e131f] transition-opacity duration-150 hover:opacity-92"
            >
              Create your account
            </Link>
          </div>
        </section>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <BrandMark href="/" />
            <div className="flex items-center gap-6 text-[0.875rem] text-[var(--text-muted)]">
              <Link href="/login" className="hover:text-[var(--text-primary)]">
                Sign in
              </Link>
              <Link href="/register" className="hover:text-[var(--text-primary)]">
                Create account
              </Link>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  const dashboard = await getUserDashboard(session.id);
  const quizzes = await prisma.quiz.findMany({
    where: { isPublished: true },
    select: { id: true, title: true, category: true },
    orderBy: { title: 'asc' },
  });
  const latestAttempt = dashboard.recentAttempts[0];
  const displayName = session.name || session.username || session.email.split('@')[0];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <DashboardAppBar
        displayName={displayName}
        email={session.email}
        availableQuizzes={dashboard.stats.availableQuizzes}
        title={`Welcome back, ${displayName}`}
        currentPath="/"
        quizzes={quizzes}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Direct workspace header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-[2rem] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)]">
              Welcome back, {displayName}
            </h1>
            <p className="mt-1.5 text-[1rem] text-[var(--text-muted)]">
              Track your recent attempts and pick up your next practice session.
            </p>
          </div>
          <Link href="/quizzes" className="qr-btn-primary self-start sm:self-auto">
            Browse quizzes
          </Link>
        </div>

        {/* Unified hairline metric bar */}
        <section
          aria-label="Study statistics"
          className="qr-surface mt-8 grid grid-cols-2 divide-y divide-[var(--border-subtle)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        >
          {[
            { label: 'Available quizzes', value: String(dashboard.stats.availableQuizzes) },
            { label: 'Quizzes attempted', value: String(dashboard.stats.quizzesAttempted) },
            { label: 'Completed quizzes', value: String(dashboard.stats.quizzesCompleted) },
            { label: 'Completion rate', value: `${dashboard.stats.completionRate}%` },
          ].map((stat) => (
            <div key={stat.label} className="p-5 sm:p-6">
              <p className="text-[0.875rem] text-[var(--text-muted)]">{stat.label}</p>
              <p className="mt-2 font-display text-[1.5rem] font-bold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Two-column workspace */}
        <section className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="qr-surface p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <div>
                <h2 className="font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]">
                  {latestAttempt ? latestAttempt.quiz.title : 'Latest session'}
                </h2>
                <p className="mt-1 text-[0.875rem] text-[var(--text-muted)]">
                  {latestAttempt
                    ? `${formatStatus(latestAttempt.status)} · Updated ${formatDate(
                        latestAttempt.completedAt || latestAttempt.startedAt
                      )}`
                    : 'Your most recent quiz attempt will appear here.'}
                </p>
              </div>
            </div>

            {latestAttempt ? (
              <div className="mt-6">
                <div className="grid grid-cols-3 gap-6 tabular-nums">
                  <div>
                    <p className="text-[0.875rem] text-[var(--text-muted)]">Score</p>
                    <p className="mt-1 font-display text-[1.5rem] font-bold text-[var(--text-primary)]">
                      {latestAttempt.correctAnswersCount}/{latestAttempt.totalQuestions}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.875rem] text-[var(--text-muted)]">Accuracy</p>
                    <p className="mt-1 font-display text-[1.5rem] font-bold text-[var(--text-primary)]">
                      {latestAttempt.totalQuestions > 0
                        ? Math.round(
                            (latestAttempt.correctAnswersCount / latestAttempt.totalQuestions) * 100
                          )
                        : 0}
                      %
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.875rem] text-[var(--text-muted)]">Started</p>
                    <p className="mt-1 text-[1rem] font-semibold text-[var(--text-primary)]">
                      {formatDate(latestAttempt.startedAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{
                      width: `${
                        latestAttempt.totalQuestions > 0
                          ? Math.round(
                              (latestAttempt.correctAnswersCount / latestAttempt.totalQuestions) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="mt-6 flex justify-end">
                  {latestAttempt.status === 'COMPLETED' ? (
                    <Link
                      href={`/quiz/${latestAttempt.quizId}/review`}
                      className="qr-btn-primary qr-btn-compact"
                    >
                      Review results
                    </Link>
                  ) : (
                    <Link
                      href={`/quiz/${latestAttempt.quizId}`}
                      className="qr-btn-primary qr-btn-compact"
                    >
                      Resume quiz
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 py-8 text-center">
                <p className="text-[1rem] text-[var(--text-muted)]">
                  Start a quiz to begin tracking your progress here.
                </p>
                <div className="mt-5">
                  <Link href="/quizzes" className="qr-btn-secondary qr-btn-compact">
                    Explore available quizzes
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="qr-surface p-6 sm:p-7">
            <h2 className="font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]">
              Recent activity
            </h2>

            <div className="mt-4 divide-y divide-[var(--border-subtle)]">
              {dashboard.recentAttempts.length > 0 ? (
                dashboard.recentAttempts.map((attempt) => (
                  <div key={attempt.id} className="py-4 first:pt-2 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[1rem] font-semibold text-[var(--text-primary)]">
                          {attempt.quiz.title}
                        </p>
                        <p className="mt-0.5 text-[0.875rem] text-[var(--text-muted)]">
                          {formatStatus(attempt.status)}
                        </p>
                      </div>
                      <p className="shrink-0 text-[1rem] font-semibold text-[var(--accent-text)] tabular-nums">
                        {attempt.correctAnswersCount}/{attempt.totalQuestions}
                      </p>
                    </div>

                    {attempt.status === 'COMPLETED' ? (
                      <div className="mt-2">
                        <Link
                          href={`/quiz/${attempt.quizId}/review`}
                          className="text-[0.875rem] font-medium text-[var(--accent-text)] hover:underline"
                        >
                          Review results
                        </Link>
                      </div>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="py-6 text-[0.875rem] text-[var(--text-muted)]">
                  No recent quiz attempts yet.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Progress overview list */}
        <section className="qr-surface mt-8 p-6 sm:p-7">
          <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]">
              Progress overview
            </h2>
            <p className="text-[0.875rem] font-semibold text-[var(--accent-text)] tabular-nums">
              {dashboard.stats.averagePercentageScore}% average score
            </p>
          </div>

          <div className="mt-2 divide-y divide-[var(--border-subtle)]">
            {dashboard.quizzes.length > 0 ? (
              dashboard.quizzes.map((progress) => (
                <div
                  key={progress.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[1rem] font-semibold text-[var(--text-primary)]">
                      {progress.quiz.title}
                    </p>
                    <p className="mt-0.5 text-[0.875rem] text-[var(--text-muted)] tabular-nums">
                      {progress.isCompleted ? 'Completed' : 'In progress'} ·{' '}
                      {progress.attemptsCount} {progress.attemptsCount === 1 ? 'attempt' : 'attempts'}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 tabular-nums">
                    <div className="text-left sm:text-right">
                      <p className="text-[0.875rem] text-[var(--text-muted)]">Best score</p>
                      <p className="text-[1rem] font-semibold text-[var(--text-primary)]">
                        {progress.highestScore}%
                      </p>
                    </div>
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${Math.min(progress.highestScore, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-[1rem] text-[var(--text-muted)]">
                You have not started any quizzes yet.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

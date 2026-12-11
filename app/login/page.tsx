import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';
import LoginForm from './login-form';

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Sign in to QuizRand to resume your quizzes, check your scores, and track your learning progress.',
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-primary)] sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex justify-center">
            <BrandMark href="/" />
          </div>

          <h1 className="mt-6 font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]">
            Welcome back
          </h1>
          <p className="mt-2 text-[0.875rem] text-[var(--text-muted)]">
            Sign in to continue your practice sessions and view your scores.
          </p>
        </div>

        <div className="qr-surface p-6 sm:p-8">
          <LoginForm />
        </div>

        <p className="text-center text-[0.875rem] text-[var(--text-muted)]">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            id="link-go-to-register"
            className="font-semibold text-[var(--accent-text)] hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}

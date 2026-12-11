import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';
import RegisterForm from './register-form';

export const metadata: Metadata = {
  title: 'Create an account',
  description:
    'Join QuizRand to practice with timed quizzes, review answer explanations, and track your scores.',
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-primary)] sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex justify-center">
            <BrandMark href="/" />
          </div>

          <h1 className="mt-6 font-display text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--text-primary)]">
            Create your account
          </h1>
          <p className="mt-2 text-[0.875rem] text-[var(--text-muted)]">
            Start practicing quizzes and keep your progress saved across sessions.
          </p>
        </div>

        <div className="qr-surface p-6 sm:p-8">
          <RegisterForm />
        </div>

        <p className="text-center text-[0.875rem] text-[var(--text-muted)]">
          Already have an account?{' '}
          <Link
            href="/login"
            id="link-go-to-login"
            className="font-semibold text-[var(--accent-text)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

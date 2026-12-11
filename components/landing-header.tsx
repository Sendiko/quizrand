'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[background-color,border-color,backdrop-filter] duration-200 ${
        scrolled
          ? 'border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandMark href="/" />

        <nav aria-label="Primary navigation" className="flex items-center gap-6">
          <Link
            href="/login"
            className="text-[0.875rem] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="qr-btn-primary qr-btn-compact"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}

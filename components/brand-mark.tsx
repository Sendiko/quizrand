import Link from 'next/link';

interface BrandMarkProps {
  href?: string;
  inverse?: boolean;
}

export function BrandMark({ href = '/', inverse = false }: BrandMarkProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 256 256"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="256"
          height="256"
          rx="56"
          fill={inverse ? '#ffffff' : 'var(--text-primary)'}
        />
        <circle
          cx="118"
          cy="118"
          r="54"
          fill="none"
          stroke={inverse ? '#0e131f' : 'var(--bg-surface)'}
          strokeWidth="22"
        />
        <line
          x1="156"
          y1="156"
          x2="196"
          y2="196"
          stroke="var(--accent)"
          strokeWidth="24"
          strokeLinecap="round"
        />
      </svg>
      <span
        className="font-display text-[1.375rem] font-bold tracking-[-0.03em] leading-none"
        style={{ color: inverse ? 'var(--text-inverse)' : 'var(--text-primary)' }}
      >
        QuizRand
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex items-center focus-visible:rounded-md">
      {content}
    </Link>
  );
}

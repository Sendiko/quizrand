'use client';

import { logoutUserAction } from '@/app/actions/auth';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { BrandMark } from '@/components/brand-mark';

interface DashboardAppBarProps {
  displayName: string;
  email: string;
  availableQuizzes: number;
  title?: string;
  currentPath: string;
  quizzes: Array<{ id: string; title: string; category: string | null }>;
}

const navItems = [
  { label: 'Dashboard', href: '/' },
  { label: 'Quizzes', href: '/quizzes' },
];

export function DashboardAppBar({
  displayName,
  email,
  availableQuizzes,
  currentPath,
  quizzes,
}: DashboardAppBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const query = search.trim().toLowerCase();
  const filteredQuizzes = query
    ? quizzes.filter((quiz) =>
        `${quiz.title} ${quiz.category ?? ''}`.toLowerCase().includes(query)
      )
    : [];
  const searchOpen = searchFocused && query.length > 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <div className="md:hidden">
              <IconButton
                edge="start"
                color="inherit"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen(true)}
                size="small"
              >
                <MenuIcon />
              </IconButton>
            </div>

            <BrandMark href="/" />

            <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active =
                  currentPath === item.href ||
                  (item.href !== '/' && currentPath.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-[8px] px-3 py-1.5 text-[0.875rem] font-medium transition-[background-color,color] duration-150 ${
                      active
                        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div ref={searchContainerRef} className="relative hidden w-56 sm:block lg:w-72">
              <div className="flex h-9 items-center gap-2 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 transition-[border-color] duration-150 focus-within:border-[var(--accent)]">
                <SearchIcon sx={{ fontSize: 18, color: 'var(--text-muted)' }} />
                <input
                  type="search"
                  placeholder="Search quizzes..."
                  value={search}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search quizzes"
                  className="w-full bg-transparent text-[0.875rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>

              {searchOpen ? (
                <div className="qr-surface absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-80 overflow-y-auto shadow-[0_16px_40px_rgb(14_19_31_/_0.12)]">
                  {filteredQuizzes.length > 0 ? (
                    <ul className="divide-y divide-[var(--border-subtle)]">
                      {filteredQuizzes.map((quiz) => (
                        <li key={quiz.id}>
                          <Link
                            href={`/quiz/${quiz.id}`}
                            onClick={() => {
                              setSearch('');
                              setSearchFocused(false);
                            }}
                            className="block px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--bg-subtle)]"
                          >
                            <p className="text-[0.875rem] font-medium text-[var(--text-primary)]">
                              {quiz.title}
                            </p>
                            <p className="text-[0.875rem] text-[var(--text-muted)]">
                              {quiz.category || 'General'}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-3.5 py-3 text-[0.875rem] text-[var(--text-muted)]">
                      No matching quizzes
                    </p>
                  )}
                </div>
              ) : null}
            </div>

            <div className="hidden items-center gap-3 border-l border-[var(--border-subtle)] pl-3 md:flex">
              <span className="max-w-[140px] truncate text-[0.875rem] font-medium text-[var(--text-primary)]">
                {displayName}
              </span>
              <form action={logoutUserAction}>
                <button
                  type="submit"
                  className="text-[0.875rem] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 280,
            p: 2.5,
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
          },
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <BrandMark href="/" />
            <IconButton
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </div>

          <nav aria-label="Mobile navigation" className="mt-4 flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                currentPath === item.href ||
                (item.href !== '/' && currentPath.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`rounded-[9px] px-3 py-2.5 text-[1rem] font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-[var(--border-subtle)] pt-4">
            <p className="text-[0.875rem] font-semibold text-[var(--text-primary)]">{displayName}</p>
            <p className="truncate text-[0.875rem] text-[var(--text-muted)]">{email}</p>
            <p className="mt-1 text-[0.875rem] text-[var(--text-muted)] tabular-nums">
              {availableQuizzes} available quizzes
            </p>
            <form action={logoutUserAction} className="mt-4">
              <button type="submit" className="qr-btn-secondary qr-btn-compact w-full">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </Drawer>
    </>
  );
}

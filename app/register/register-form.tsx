'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { registerUserAction, type RegisterActionResult } from '@/app/actions/auth';

function calculatePasswordStrength(password: string) {
  if (!password) return { score: 0, label: 'Too short' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { score: 1, label: 'Weak' };
  if (score <= 3) return { score: 2, label: 'Fair' };
  if (score <= 4) return { score: 3, label: 'Good' };
  return { score: 4, label: 'Strong' };
}

export default function RegisterForm() {
  const [state, formAction, isPending] = useActionState<RegisterActionResult | null, FormData>(
    registerUserAction,
    null
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const strength = calculatePasswordStrength(password);

  if (state?.success && state.user) {
    return (
      <div id="register-success-card" className="flex flex-col items-center gap-5 py-2 text-center">
        <h2 className="font-display text-[1.5rem] font-semibold text-[var(--text-primary)]">
          Account created
        </h2>
        <p className="text-[1rem] text-[var(--text-muted)]">
          Welcome,{' '}
          <strong className="font-semibold text-[var(--text-primary)]">{state.user.name}</strong>.
          Your account is ready.
        </p>
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Link href="/" className="qr-btn-primary flex-1">
            Go to dashboard
          </Link>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="qr-btn-secondary flex-1"
          >
            Register another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} id="register-form" className="flex flex-col gap-5">
      {state && !state.success && state.message ? (
        <Alert severity="error">{state.message}</Alert>
      ) : null}

      <TextField
        id="register-name"
        name="username"
        label="Username"
        placeholder="yourname"
        autoComplete="username"
        required
        fullWidth
        disabled={isPending}
        error={Boolean(state?.errors?.username)}
        helperText={state?.errors?.username?.[0]}
      />

      <TextField
        id="register-email"
        name="email"
        label="Email address"
        placeholder="you@example.com"
        type="email"
        autoComplete="email"
        required
        fullWidth
        disabled={isPending}
        error={Boolean(state?.errors?.email)}
        helperText={state?.errors?.email?.[0]}
      />

      <TextField
        id="register-password"
        name="password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="new-password"
        required
        fullWidth
        disabled={isPending}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={Boolean(state?.errors?.password)}
        helperText={state?.errors?.password?.[0]}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  edge="end"
                >
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[0.875rem]">
          <span className="text-[var(--text-muted)]">Password strength</span>
          <span className="font-semibold text-[var(--text-primary)]">{strength.label}</span>
        </div>
        <LinearProgress variant="determinate" value={strength.score * 25} />
      </div>

      <button type="submit" disabled={isPending} className="qr-btn-primary mt-1 w-full">
        {isPending ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  );
}

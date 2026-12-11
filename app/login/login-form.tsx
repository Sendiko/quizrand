'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { loginUserAction, type LoginActionResult } from '@/app/actions/auth';

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState<LoginActionResult | null, FormData>(
    loginUserAction,
    null
  );
  const [showPassword, setShowPassword] = useState(false);

  if (state?.success && state.user) {
    return (
      <div id="login-success-card" className="flex flex-col items-center gap-5 py-2 text-center">
        <h2 className="font-display text-[1.5rem] font-semibold text-[var(--text-primary)]">
          Signed in
        </h2>
        <p className="text-[1rem] text-[var(--text-muted)]">
          Welcome back,{' '}
          <strong className="font-semibold text-[var(--text-primary)]">
            {state.user.name || state.user.username || state.user.email}
          </strong>
          . Your quizzes and progress are ready.
        </p>
        <Link href="/" className="qr-btn-primary w-full">
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} id="login-form" className="flex flex-col gap-5">
      {state && !state.success && state.message ? (
        <Alert severity="error">{state.message}</Alert>
      ) : null}

      <TextField
        id="login-username"
        name="username"
        label="Username"
        placeholder="johndoe"
        autoComplete="username"
        required
        fullWidth
        disabled={isPending}
        error={Boolean(state?.errors?.username)}
        helperText={state?.errors?.username?.[0]}
      />

      <TextField
        id="login-password"
        name="password"
        label="Password"
        placeholder="Enter your password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        required
        fullWidth
        disabled={isPending}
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

      <button type="submit" disabled={isPending} className="qr-btn-primary mt-1 w-full">
        {isPending ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}

'use client';

import { createTheme, ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';

const theme = createTheme({
  palette: {
    background: {
      default: '#f4f5f7',
      paper: '#ffffff',
    },
    text: {
      primary: '#0e131f',
      secondary: '#4a5568',
    },
    primary: {
      main: '#1446e6',
      light: '#e8eeff',
      dark: '#0f38bd',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#4a5568',
    },
  },
  typography: {
    fontFamily: 'var(--font-inter), system-ui, -apple-system, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
          '&.MuiButton-containedPrimary': {
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-on)',
            '&:hover': {
              backgroundColor: 'var(--accent-hover)',
            },
          },
          '&.MuiButton-outlinedPrimary': {
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
            '&:hover': {
              borderColor: 'var(--text-muted)',
              backgroundColor: 'var(--bg-subtle)',
            },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 10,
          '& input': {
            color: 'var(--text-primary)',
          },
          '& input::placeholder': {
            color: 'var(--text-muted)',
            opacity: 0.85,
          },
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'var(--border-strong)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'var(--text-muted)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: 'var(--accent)',
            borderWidth: 2,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: 'var(--text-muted)',
          '&.Mui-focused': {
            color: 'var(--accent)',
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          flexShrink: 0,
          color: 'var(--border-strong)',
          padding: 8,
          '&.Mui-checked': {
            color: 'var(--accent)',
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          backgroundColor: 'var(--bg-subtle)',
          borderRadius: 999,
          height: 6,
        },
        bar: {
          backgroundColor: 'var(--accent)',
          borderRadius: 999,
        },
      },
    },
  },
});

export function MuiProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}

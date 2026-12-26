import { createTheme } from '@mui/material/styles';
import { tokens } from './tokens.js';

const { color, font, radius } = tokens;

/**
 * design.md tokens mapped onto an MUI theme. Two grounds share one set of components: the berry
 * table and the white cards on it. So text, labels and quiet buttons inherit `currentColor` from
 * the ground they sit on, and only the action blue and the red are fixed.
 */
export const theme = createTheme({
  palette: {
    background: { default: color.table, paper: color.card },
    text: { primary: color.onTable, secondary: color.onTableSoft },
    primary: { main: color.action, dark: color.actionDeep, contrastText: color.ink },
    error: { main: color.bad, contrastText: '#ffffff' },
    divider: color.tableLine,
  },
  typography: {
    fontFamily: font.body,
    h1: { fontFamily: font.display, fontWeight: 700 },
    h2: { fontFamily: font.display, fontWeight: 700, letterSpacing: '-0.005em' },
    h3: { fontFamily: font.display, fontWeight: 700 },
    button: { fontWeight: 700, textTransform: 'none' },
  },
  shape: { borderRadius: radius.control },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '::selection': { backgroundColor: color.action, color: color.ink },
        // Keeps a focused control clear of the board's bottom bar.
        html: { scrollPaddingBottom: 110 },
        'h1, h2, h3': { textWrap: 'balance' },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': { animation: 'none !important', transition: 'none !important' },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': { outline: '3px solid currentColor', outlineOffset: 3 },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          '&.Mui-disabled': { opacity: 0.65, color: 'inherit' },
          '&.MuiButton-contained.Mui-disabled': {
            // Not a faded blue, which reads as a broken colour: a quiet well on either ground.
            backgroundColor: 'color-mix(in srgb, currentColor 14%, transparent)',
          },
          // Its own ink is invisible on the table, so ring it in the action blue.
          '&.MuiButton-contained.Mui-focusVisible': { outlineColor: color.action },
        },
        sizeLarge: { minHeight: 54, fontSize: 18 },
        outlined: { borderWidth: 1.5, borderColor: 'currentColor' },
      },
    },
    // The label sits above its field, never on the border, so it reads on either ground.
    MuiInputLabel: {
      defaultProps: { shrink: true },
      styleOverrides: {
        root: {
          position: 'static',
          transform: 'none',
          marginBottom: 6,
          fontSize: 16,
          fontWeight: 600,
          color: 'inherit',
          '&.Mui-focused, &.Mui-disabled': { color: 'inherit' },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: color.card,
          color: color.ink,
          fontSize: 18,
          '&.Mui-focused': { outline: `3px solid ${color.action}`, outlineOffset: 2 },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: color.ink },
        },
        input: { '&::placeholder': { color: color.inkSoft, opacity: 1 } },
        notchedOutline: { top: 0, borderColor: color.inkSoft, '& legend': { display: 'none' } },
      },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { margin: '6px 0 0', fontSize: 16, color: 'inherit' } },
    },
    MuiDialog: {
      styleOverrides: { paper: { color: color.ink, borderRadius: radius.card, padding: 8 } },
    },
    MuiDialogTitle: {
      styleOverrides: { root: { fontFamily: font.display, fontWeight: 700, fontSize: 28 } },
    },
    MuiDialogContentText: { styleOverrides: { root: { color: color.ink, fontSize: 17 } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '8px 16px 16px', gap: 8 } } },
  },
});

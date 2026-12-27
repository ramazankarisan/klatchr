import { createTheme } from '@mui/material/styles';
import { tokens } from './tokens.js';

const { color, font, radius, type } = tokens;

/** design.md tokens mapped onto an MUI theme: one dark ground, off-white actions. Bright colour is
 * left to the players, so no component here uses any. */
export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: color.ground, paper: color.panel },
    text: { primary: color.text, secondary: color.textSoft },
    primary: { main: color.text, dark: '#FFFFFF', contrastText: color.ground },
    error: { main: color.danger, contrastText: '#FFFFFF' },
    divider: color.line,
  },
  typography: {
    fontFamily: font,
    fontWeightRegular: 450,
    body1: { fontSize: type.body },
    h1: { fontWeight: 700, letterSpacing: '-0.01em' },
    h2: { fontWeight: 650 },
    h3: { fontWeight: 650 },
    button: { fontWeight: 650, textTransform: 'none' },
  },
  shape: { borderRadius: radius.control },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '::selection': { backgroundColor: color.text, color: color.ink },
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
          '&.Mui-focusVisible': { outline: `3px solid ${color.text}`, outlineOffset: 3 },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          '& .MuiButton-startIcon': { marginLeft: 0 },
          '&.Mui-disabled': { color: color.textSoft },
          '&.MuiButton-contained.Mui-disabled': {
            backgroundColor: color.panel,
            boxShadow: `inset 0 0 0 2px ${color.lineSoft}`,
          },
        },
        sizeLarge: { minHeight: 56, fontSize: type.lead },
        // A secondary button has a fill and a border, so it reads as a button in a bright room.
        outlined: {
          borderWidth: 2,
          borderColor: color.line,
          backgroundColor: color.control,
          '&:hover': { backgroundColor: color.panel, borderColor: color.text },
        },
      },
    },
    // The label sits above its field, never on the border.
    MuiInputLabel: {
      defaultProps: { shrink: true },
      styleOverrides: {
        root: {
          position: 'static',
          transform: 'none',
          marginBottom: 6,
          fontSize: type.body,
          fontWeight: 600,
          color: 'inherit',
          '&.Mui-focused, &.Mui-disabled': { color: 'inherit' },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: color.field,
          color: color.ink,
          fontSize: type.lead,
          '&.Mui-focused': { outline: `3px solid ${color.text}`, outlineOffset: 2 },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: color.ink },
        },
        input: { '&::placeholder': { color: color.inkSoft, opacity: 1 } },
        notchedOutline: { top: 0, borderColor: color.line, '& legend': { display: 'none' } },
      },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { margin: '6px 0 0', fontSize: type.body, color: color.textSoft } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          border: `2px solid ${color.line}`,
          borderRadius: radius.card,
          padding: 8,
          margin: 16,
        },
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { fontWeight: 650, fontSize: type.title } } },
    MuiDialogContentText: { styleOverrides: { root: { color: color.text, fontSize: type.body } } },
    MuiDialogActions: {
      styleOverrides: {
        root: { padding: '8px 16px 16px', gap: 8, '& button': { whiteSpace: 'nowrap' } },
      },
    },
  },
});

import type { ReactNode } from 'react';

/** The app's one icon set: a 24-unit grid, one stroke weight, sized to the text beside it. */
const paths = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  next: 'M4 12h15M13 6l6 6-6 6',
  up: 'M5 15l7-7 7 7',
  grip: 'M5 9h14M5 15h14',
  phone: 'M8 2.5h8a2 2 0 012 2v15a2 2 0 01-2 2H8a2 2 0 01-2-2v-15a2 2 0 012-2zM11 18h2',
  play: 'M7 4.5l12 7.5-12 7.5z',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 100 6 3 3 0 000-6',
  stop: 'M7 5h10a2 2 0 012 2v10a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2z',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  send: 'M21 3L10 14M21 3l-7 18-4-7-7-4z',
  pencil: 'M4 20h4L19 9l-4-4L4 16z',
  speech: 'M4 5h16v11H11l-5 4v-4H4z',
  people:
    'M9 4a4 4 0 100 8 4 4 0 000-8M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a4 4 0 010 7M18.5 14.5c2.3.8 3.5 2.6 3.5 5.5',
  leave: 'M14 4H6a2 2 0 00-2 2v12a2 2 0 002 2h8M10 12h11M17 8l4 4-4 4',
  search: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13M20 20l-4.8-4.8',
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }): ReactNode {
  return (
    <svg
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      style={{ flex: '0 0 auto' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

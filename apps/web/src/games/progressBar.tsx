import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../tokens.js';

/** The one "N of M" progress bar (UX-2 phone): a white fill in a dark well,
 * exposed as a `progressbar` with its count. `label` names it; `height` sizes it. */
export function ProgressBar({
  done,
  total,
  label,
  height,
}: {
  done: number;
  total: number;
  label: string;
  height: string | number;
}): ReactNode {
  const pct = total > 0 ? Math.min(100, (done / total) * 100) : 0;
  return (
    <Box
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      sx={{
        // Keeps its own height in a column.
        flex: '0 0 auto',
        height,
        borderRadius: 999,
        backgroundColor: tokens.color.tableDeep,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ height: '100%', width: `${pct}%`, backgroundColor: tokens.color.onTable }} />
    </Box>
  );
}

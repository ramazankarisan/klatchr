import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { boundedText } from '@klatchr/core';
import { MAX_PROMPTS, MAX_PROMPT_LEN, type PromptPack } from '@klatchr/games';
import { Box, Button, IconButton, TextField, Typography } from '@mui/material';
import { type ReactNode, useCallback, useRef, useState } from 'react';
import { Icon } from '../components/icons.js';
import { anyWords } from '../components/pieces.js';
import { tokens } from '../tokens.js';

/**
 * The host's question editor (Cycle 11, reworked Cycle 12), shared by every prompt-driven
 * game — each game supplies its own `packs`. One working list: tap a pack to pour its
 * questions in, tap it again to take them out (toggle); drag a row's handle to reorder (the
 * list order is the ask order); delete any line, or type your own. The list bubbles up as
 * plain strings via `onChange`; the host screen sends it as `configureGame` and caches it.
 * An empty list ⇒ the game's built-in bank.
 */

interface Item {
  text: string;
  source: string;
}

const norm = (s: string): string => s.trim().toLowerCase();

/** Reorder `items` by moving the row keyed `activeId` to where `overId` sits (drag result).
 * Pure + exported so the reorder is unit-testable without a real drag in jsdom. */
export function reorderByText(items: readonly Item[], activeId: string, overId: string): Item[] {
  const from = items.findIndex((i) => i.text === activeId);
  const to = items.findIndex((i) => i.text === overId);
  return from === -1 || to === -1 ? [...items] : arrayMove([...items], from, to);
}

interface PromptSetEditorProps {
  packs: readonly PromptPack[];
  onChange: (prompts: string[]) => void;
  // A previously-authored list (from the client cache) to rehydrate on mount — so a reload
  // or a re-opened panel shows the real set instead of an empty "built-in" one (F1, Cycle 11).
  initial?: readonly string[];
}

export function PromptSetEditor({
  packs,
  onChange,
  initial = [],
}: PromptSetEditorProps): ReactNode {
  const [items, setItems] = useState<readonly Item[]>(() =>
    initial.map((text) => ({ text, source: 'saved' })),
  );
  const [draft, setDraft] = useState('');
  const [repeated, setRepeated] = useState(false);
  // The question just typed in: its row comes into view, since the list may be off the screen.
  const [fresh, setFresh] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const full = items.length >= MAX_PROMPTS;
  // Beside the field, since the list can push what stands below it off the screen.
  const note = full
    ? `That’s the max of ${MAX_PROMPTS} questions. Remove one to add another.`
    : repeated
      ? 'This question is already in your list.'
      : '';
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const has = (text: string): boolean => items.some((i) => norm(i.text) === norm(text));

  const commit = (next: readonly Item[]): void => {
    const capped = next.slice(0, MAX_PROMPTS); // never show more than the game will play (F3)
    setItems(capped);
    setRepeated(false);
    onChange(capped.map((i) => i.text));
  };

  // F1: a pack toggles — if all its questions are already in the list, tapping removes exactly
  // them; otherwise it appends the ones not already there.
  const togglePack = (pack: PromptPack): void => {
    if (pack.prompts.every((p) => has(p))) {
      const inPack = new Set(pack.prompts.map(norm));
      commit(items.filter((i) => !inPack.has(norm(i.text))));
      return;
    }
    const additions = pack.prompts
      .filter((p) => p.trim().length > 0 && !has(p))
      .map((text) => ({ text, source: pack.name }));
    commit([...items, ...additions]);
  };

  const remove = (index: number): void => commit(items.filter((_, i) => i !== index));

  const addCustom = (): void => {
    const text = boundedText(draft, MAX_PROMPT_LEN); // the same rule the game applies
    // Every press answers: ready for the next question, or for the missing one.
    field.current?.focus({ preventScroll: true });
    if (text.length === 0 || full) {
      return;
    }
    if (has(text)) {
      setRepeated(true);
      return;
    }
    setDraft('');
    setFresh(text);
    commit([...items, { text, source: 'yours' }]);
  };

  const onDragEnd = (e: DragEndEvent): void => {
    const { active, over } = e;
    if (over !== null && active.id !== over.id) {
      commit(reorderByText(items, String(active.id), String(over.id)));
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
        pt: 2.5,
        borderTop: `2px solid ${tokens.color.lineSoft}`,
      }}
    >
      <Box>
        <Label>Add a pack, or tap it again to remove it</Label>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
          {packs.map((pack) => {
            const added = pack.prompts.every((p) => has(p));
            return (
              <Button
                key={pack.id}
                onClick={() => togglePack(pack)}
                aria-pressed={added}
                disabled={full && !added}
                variant={added ? 'contained' : 'outlined'}
                color={added ? 'primary' : 'inherit'}
                startIcon={<Icon name={added ? 'check' : 'plus'} />}
                sx={{ px: 1.75, fontSize: tokens.type.body }}
              >
                {pack.name}
              </Button>
            );
          })}
        </Box>
      </Box>

      <Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            label="Type a question of your own"
            value={draft}
            inputRef={field}
            onChange={(e) => {
              setDraft(e.target.value);
              setRepeated(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustom();
              }
            }}
            disabled={full}
            slotProps={{ htmlInput: { maxLength: MAX_PROMPT_LEN } }}
            sx={{ '& .MuiOutlinedInput-root': { height: 48 } }}
            fullWidth
          />
          <Button
            variant="contained"
            onClick={addCustom}
            disabled={full}
            startIcon={<Icon name="plus" />}
            sx={{ minHeight: 48, fontSize: tokens.type.body }}
          >
            Add
          </Button>
        </Box>
        <Typography aria-live="polite" sx={{ mt: note === '' ? 0 : 0.75 }}>
          {note}
        </Typography>
      </Box>

      <Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Label>Your questions, drag to reorder</Label>
          <Typography sx={{ color: tokens.color.textSoft }}>
            {items.length} {items.length === 1 ? 'question' : 'questions'}
          </Typography>
        </Box>
        {items.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext
              items={items.map((i) => i.text)}
              strategy={verticalListSortingStrategy}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  mt: 1,
                  maxHeight: 'max(240px, 34vh)',
                  overflowY: 'auto',
                }}
              >
                {items.map((item, i) => (
                  <SortableRow
                    key={item.text}
                    item={item}
                    index={i}
                    fresh={item.text === fresh}
                    onRemove={() => remove(i)}
                  />
                ))}
              </Box>
            </SortableContext>
          </DndContext>
        ) : null}
      </Box>

      <Typography sx={{ color: tokens.color.textSoft }}>
        {items.length === 0
          ? 'No questions yet. Add a pack, or type your own.'
          : `Played in this order, one per round. The game ends after ${items.length} ${items.length === 1 ? 'round' : 'rounds'}.`}
      </Typography>
    </Box>
  );
}

function SortableRow({
  item,
  index,
  fresh,
  onRemove,
}: { item: Item; index: number; fresh: boolean; onRemove: () => void }): ReactNode {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.text,
  });
  const ref = useCallback(
    (node: HTMLElement | null) => {
      setNodeRef(node);
      if (fresh) {
        node?.scrollIntoView?.({ block: 'nearest' }); // jsdom has none
      }
    },
    [setNodeRef, fresh],
  );
  return (
    <Box
      ref={ref}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        backgroundColor: isDragging ? tokens.color.control : tokens.color.well,
        borderRadius: `${tokens.radius.control}px`,
        border: `2px solid ${fresh ? tokens.color.line : 'transparent'}`,
        pl: 0.5,
        py: 0.5,
      }}
    >
      <Box
        component="span"
        aria-label={`Reorder “${item.text}”`}
        {...attributes}
        {...listeners}
        sx={{
          cursor: 'grab',
          color: tokens.color.textSoft,
          fontSize: tokens.type.lead,
          display: 'grid',
          placeItems: 'center',
          width: 44,
          height: 44,
          touchAction: 'none',
        }}
      >
        <Icon name="grip" />
      </Box>
      <Typography sx={{ fontVariantNumeric: 'tabular-nums', color: tokens.color.textSoft }}>
        {index + 1}
      </Typography>
      <Typography sx={{ ...anyWords, flex: 1, lineHeight: 1.3 }}>{item.text}</Typography>
      <Typography sx={{ fontSize: tokens.type.body, color: tokens.color.textSoft }}>
        {item.source}
      </Typography>
      <IconButton
        aria-label={`Remove “${item.text}”`}
        onClick={onRemove}
        sx={{ color: 'inherit', fontSize: tokens.type.body, width: 44, height: 44 }}
      >
        <Icon name="cross" />
      </IconButton>
    </Box>
  );
}

function Label({ children }: { children: ReactNode }): ReactNode {
  return <Typography sx={{ fontWeight: 650 }}>{children}</Typography>;
}

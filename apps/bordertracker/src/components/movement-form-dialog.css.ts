import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const formStack = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
});

export const gridTwoCols = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: vars.space['4'],
});

export const inlineRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
});

export const checkboxGrid = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space['3'],
});

export const docsBox = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['2'],
  padding: vars.space['3'],
  borderRadius: vars.radius.md,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
  backgroundColor: vars.color.surface.surface1,
  maxHeight: `calc(${vars.space['16']} * 2.5)`,
  overflowY: 'auto',
});

export const mutedNote = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.xs,
  color: vars.color.text.muted,
});

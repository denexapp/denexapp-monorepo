import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const accountSectionGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: vars.space['3'],
  alignItems: 'end',
});

export const itemList = style({
  listStyle: 'none',
  margin: vars.space['0'],
  padding: vars.space['0'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['3'],
});

export const itemCard = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['2'],
  padding: vars.space['4'],
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.surface.surface1,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
});

export const itemTitle = style({
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.semibold,
  color: vars.color.text.primary,
});

export const itemMeta = style({
  fontSize: vars.font.size.xs,
  color: vars.color.text.secondary,
});

export const formStack = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
});

export const gridTwoCols = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: vars.space['4'],
});
